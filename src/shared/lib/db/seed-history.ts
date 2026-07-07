import { db } from './index';
import { 
  users, 
  accounts, 
  budgets, 
  goals, 
  transactions, 
  widgets, 
  invoices, 
  integrations, 
  investmentAssets, 
  investmentPortfolios 
} from './schema';
import fs from 'fs';
import path from 'path';

// Generador pseudo-aleatorio determinista para evitar diferencias entre ejecuciones
class SeededRandom {
  private seed: number;
  constructor(seed: number) {
    this.seed = seed;
  }
  next(): number {
    const x = Math.sin(this.seed++) * 10000;
    return x - Math.floor(x);
  }
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
  choice<T>(arr: T[]): T {
    const idx = Math.floor(this.next() * arr.length);
    return arr[idx];
  }
}

// Formateador de fecha local para db.json
function formatDateJson(date: Date): string {
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

async function seedHistory() {
  const localUserId = "usr_local_dev";
  let pgFailed = false;
  console.log("=== INICIANDO LIMPIEZA DE BASE DE DATOS ===");

  // 1. Limpieza de base de datos Postgres (Neon)
  try {
    await db.delete(transactions);
    await db.delete(accounts);
    await db.delete(budgets);
    await db.delete(goals);
    await db.delete(widgets);
    await db.delete(integrations);
    await db.delete(invoices);
    await db.delete(investmentAssets);
    await db.delete(investmentPortfolios);
    await db.delete(users);
    console.log("✓ Limpieza de Postgres completada.");
  } catch (error) {
    console.warn("Advertencia en limpieza de Postgres (se omitirá la carga en Postgres):", error);
    pgFailed = true;
  }

  // 2. Definición de Catálogos y Datos Base
  console.log("Insertando usuario base...");
  const userProfile = {
    id: localUserId,
    name: "Alejandro López",
    email: "alejandro@correo.com",
    phone: "+52 55 1234 5678",
    currency: "Peso mexicano (MXN)",
    timezone: "(GMT-06:00) Ciudad de México",
    bio: "Apasionado por las finanzas y la tecnología. Me gusta usar los datos para tomar mejores decisiones.",
    theme: "Oscuro",
    defaultView: "Dashboard",
    fastLogin: true,
    weeklyStart: "Lunes",
    dateFormat: "DD/MM/YYYY",
    numberFormat: "1,234.56",
    roundAmounts: false,
    includeTransfers: true,
    defaultAccount: "Cuenta Corriente - BBVA",
    planName: "Pro",
    planBilling: "mensual",
    planNextCharge: "15 jul 2026",
  };
  if (!pgFailed) {
    try {
      await db.insert(users).values(userProfile);
    } catch (e) {
      console.warn("Fallo al insertar usuario en Postgres, se omitirán escrituras de Postgres:", e);
      pgFailed = true;
    }
  }

  console.log("Definiendo cuentas bancarias...");
  const accountsData = [
    { id: "acc_bbva", name: "Cuenta Corriente", type: "Cuenta bancaria", typeVariant: "primary", institution: "BBVA", balance: 3500000, currency: "MXN", bankLogoBg: "#004481", bankLogoContent: "BB" },
    { id: "acc_visa", name: "Tarjeta de Crédito", type: "Tarjeta de crédito", typeVariant: "warning", institution: "Visa", balance: 0, currency: "MXN", bankLogoBg: "#eb5757", bankLogoContent: "VI" },
    { id: "acc_ahorros", name: "Cuenta de Ahorros", type: "Inversión", typeVariant: "success", institution: "Ahorro", balance: 800000, currency: "MXN", bankLogoBg: "#e63946", bankLogoContent: "AH" },
  ];

  console.log("Definiendo presupuestos iniciales...");
  const budgetsData = [
    { id: "b_viv", label: "Vivienda", used: 0, limit: 1000000, color: "#3b82f6" },
    { id: "b_alim", label: "Alimentación", used: 0, limit: 750000, color: "#10b981" },
    { id: "b_trans", label: "Transporte", used: 0, limit: 400000, color: "#f59e0b" },
    { id: "b_ent", label: "Entretenimiento", used: 0, limit: 500000, color: "#f43f5e" },
    { id: "b_serv", label: "Servicios", used: 0, limit: 300000, color: "#8b5cf6" },
    { id: "b_comp", label: "Compras", used: 0, limit: 450000, color: "#ec4899" },
  ];

  console.log("Definiendo metas de ahorro...");
  const goalsData = [
    { id: "g_emerg", name: "Fondo de Emergencia", current: 800000, total: 1500000, color: "#10b981", tag: "Seguridad", date: "Dic 2026", emoji: "🛡️" },
    { id: "g_viaje", name: "Viaje a Japón", current: 0, total: 800000, color: "#3b82f6", tag: "Vacaciones", date: "Jun 2027", emoji: "🇯🇵" },
  ];

  console.log("Definiendo widgets del dashboard...");
  const widgetsData = [
    { id: "w1", type: "cashflow", title: "Flujo de Caja", description: "Gráfico compuesto mensual de ingresos, gastos y ahorro.", icon: "📈", gridW: 6, gridH: 6, order: 0, visible: true },
    { id: "w2", type: "accounts", title: "Cuentas Bancarias", description: "Resumen de saldos de todas tus cuentas bancarias.", icon: "🏦", gridW: 4, gridH: 6, order: 1, visible: true },
    { id: "w3", type: "recent_transactions", title: "Transacciones Recientes", description: "Lista de los últimos movimientos registrados.", icon: "💸", gridW: 4, gridH: 6, order: 2, visible: true },
    { id: "w4", type: "expenses_donut", title: "Distribución de Gastos", description: "Gráfico de dona de tus gastos mensuales por categoría.", icon: "🍩", gridW: 4, gridH: 6, order: 3, visible: true },
    { id: "w5", type: "goals", title: "Metas de Ahorro", description: "Progreso y fechas límite de tus metas de ahorro.", icon: "🎯", gridW: 4, gridH: 6, order: 4, visible: true },
    { id: "w6", type: "investments", title: "Rendimiento de Inversiones", description: "Resumen de saldos invertidos y rendimiento.", icon: "💼", gridW: 4, gridH: 6, order: 5, visible: true },
    { id: "w7", type: "billing", title: "Próximas Facturas", description: "Lista de facturas por vencer y su estado de cobro.", icon: "🧾", gridW: 4, gridH: 7, order: 6, visible: true },
    { id: "w8", type: "integrations", title: "Conexiones Bancarias", description: "Estado de sincronización de tus cuentas.", icon: "🔌", gridW: 4, gridH: 7, order: 7, visible: true },
  ];

  console.log("Definiendo integraciones...");
  const integrationsData = [
    { id: "bbva", name: "BBVA", icon: "bbva", description: "Sincronización bancaria automática", category: "bank", connected: true, status: "Conectado" },
    { id: "santander", name: "Santander", icon: "santander", description: "Sincronización bancaria automática", category: "bank", connected: true, status: "Conectado" },
    { id: "stripe", name: "Stripe", icon: "stripe", description: "Conexión de pasarela de pagos", category: "app", connected: false, status: "Desconectado" },
    { id: "slack", name: "Slack", icon: "slack", description: "Notificaciones de transacciones", category: "app", connected: false, status: "Desconectado" },
  ];

  // 3. Generación de Transacciones Históricas (Mayo 2025 - Junio 2026)
  console.log("Generando movimientos del último año...");
  const generatedTransactions: any[] = [];
  const startDate = new Date(2025, 4, 1); // 1 de mayo de 2025
  const endDate = new Date(2026, 5, 4); // 4 de junio de 2026

  const rand = new SeededRandom(54321);

  // Saldos corrientes acumulados durante la simulación (en centavos)
  let currentBBVA = 3500000; // $35,000 MXN iniciales
  let currentVisa = 0; // $0 Visa iniciales
  let currentAhorros = 800000; // $8,000 Ahorros iniciales
  let transactionIndex = 1;

  let daysSinceLastGas = 10; 
  let freelanceDayOfMonth = 7; 

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const year = d.getFullYear();
    const month = d.getMonth();
    const day = d.getDate();
    const dayOfWeek = d.getDay();

    const isDay15 = day === 15;
    const isDay30 = day === 30 || (month === 1 && day === 28 && year !== 2028) || (month === 1 && day === 29 && year === 2028);
    const isDay1 = day === 1;
    const isDay5 = day === 5;
    const isDay8 = day === 8;
    const isDay10 = day === 10;
    const isDay12 = day === 12;
    const isDay14 = day === 14;
    const isDay20 = day === 20;
    const isDay22 = day === 22;
    const isDay25 = day === 25;

    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isMonToWed = dayOfWeek >= 1 && dayOfWeek <= 3;
    const isThuToSun = dayOfWeek === 0 || dayOfWeek >= 4;

    // A. Ingresos Fijos y Transferencias
    // 1. Nómina (Ingreso quincenal)
    if (isDay15 || isDay30) {
      const payrollAmount = 1600000; // $16,000.00 MXN en centavos
      currentBBVA += payrollAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_bbva",
        description: "Salario - Nómina Empresa",
        subDescription: "Depósito de nómina quincenal",
        category: "Ingresos",
        categoryIcon: "💼",
        categoryIconBg: "#d1fae5",
        categoryIconColor: "#10b981",
        type: "income",
        typeLabel: "Ingreso",
        amount: payrollAmount,
        paymentMethod: "Transferencia",
        paymentMethodSub: "",
        logoBg: "#dbeafe",
        createdAt: new Date(d),
      });
    }

    // 2. Freelance (Side Project) - Una vez al mes en un día aleatorio entre el 5 y el 10
    if (day === 1) {
      freelanceDayOfMonth = Math.floor(rand.range(5, 11)); 
    }
    if (day === freelanceDayOfMonth) {
      const freelanceAmount = Math.round(rand.range(5000, 10000)) * 100;
      currentBBVA += freelanceAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_bbva",
        description: rand.choice(["Freelance - Desarrollo Web", "Freelance - Consultoría UI"]),
        subDescription: "Proyecto freelance mensual",
        category: "Ingresos",
        categoryIcon: "💼",
        categoryIconBg: "#d1fae5",
        categoryIconColor: "#10b981",
        type: "income",
        typeLabel: "Ingreso",
        amount: freelanceAmount,
        paymentMethod: "Transferencia",
        paymentMethodSub: "",
        logoBg: "#dbeafe",
        createdAt: new Date(d),
      });
    }

    // 3. Ahorro automático mensual (Día 25) - Transfiere $3,000 de corriente a ahorros
    if (isDay25) {
      const saveAmount = 300000; 
      currentBBVA -= saveAmount;
      currentAhorros += saveAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_bbva",
        description: "Transferencia a Ahorros",
        subDescription: "Ahorro mensual programado",
        category: "Ahorro",
        categoryIcon: "🛡️",
        categoryIconBg: "#d1fae5",
        categoryIconColor: "#10b981",
        type: "transfer",
        typeLabel: "Transferencia",
        amount: saveAmount,
        paymentMethod: "Transferencia bancaria",
        paymentMethodSub: "",
        logoBg: "#dbeafe",
        createdAt: new Date(d),
      });
    }

    // 4. Pago mensual de la tarjeta de crédito desde la cuenta corriente (Día 5)
    if (isDay5 && currentVisa > 0) {
      const cardPayment = currentVisa;
      currentBBVA -= cardPayment;
      currentVisa = 0;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_bbva",
        description: "Pago de Tarjeta Visa",
        subDescription: "Liquidación mensual de saldo",
        category: "Servicios",
        categoryIcon: "💳",
        categoryIconBg: "#eff6ff",
        categoryIconColor: "#3b82f6",
        type: "expense",
        typeLabel: "Gasto",
        amount: cardPayment,
        paymentMethod: "Transferencia bancaria",
        paymentMethodSub: "",
        logoBg: "#eff6ff",
        createdAt: new Date(d),
      });
    }

    // B. Gastos Fijos Recurrentes
    // 1. Renta mensual (Día 1)
    if (isDay1) {
      const rentAmount = 850000; 
      currentBBVA -= rentAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_bbva",
        description: "Renta Departamento",
        subDescription: "Pago mensual de alquiler",
        category: "Vivienda",
        categoryIcon: "🏠",
        categoryIconBg: "#eff6ff",
        categoryIconColor: "#3b82f6",
        type: "expense",
        typeLabel: "Gasto",
        amount: rentAmount,
        paymentMethod: "Transferencia",
        paymentMethodSub: "",
        logoBg: "#FF5A5F",
        createdAt: new Date(d),
      });
    }

    // 2. Servicio de Internet Fibra (Día 5)
    if (isDay5) {
      const internetAmount = 54900; 
      currentVisa += internetAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: "Servicio de Internet Fibra",
        subDescription: "Infinitum mensual",
        category: "Servicios",
        categoryIcon: "⚡",
        categoryIconBg: "#f5f3ff",
        categoryIconColor: "#8b5cf6",
        type: "expense",
        typeLabel: "Gasto",
        amount: internetAmount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#f5f3ff",
        createdAt: new Date(d),
      });
    }

    // 3. Plan Celular (Día 8)
    if (isDay8) {
      const phoneAmount = 39900; 
      currentVisa += phoneAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: "Plan Telefónico Telcel",
        subDescription: "Renta de plan mensual",
        category: "Servicios",
        categoryIcon: "📱",
        categoryIconBg: "#f5f3ff",
        categoryIconColor: "#8b5cf6",
        type: "expense",
        typeLabel: "Gasto",
        amount: phoneAmount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#002F6C",
        createdAt: new Date(d),
      });
    }

    // 4. Luz (CFE) - Día 10 de meses pares (JS odd months)
    if (day === 10 && month % 2 === 1) {
      const lightAmount = Math.round(rand.range(750, 950)) * 100;
      currentBBVA -= lightAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_bbva",
        description: "CFE - Recibo de Luz",
        subDescription: "Servicio de energía eléctrica bimestral",
        category: "Servicios",
        categoryIcon: "⚡",
        categoryIconBg: "#f5f3ff",
        categoryIconColor: "#8b5cf6",
        type: "expense",
        typeLabel: "Gasto",
        amount: lightAmount,
        paymentMethod: "Débito Automático",
        paymentMethodSub: "",
        logoBg: "#008B45",
        createdAt: new Date(d),
      });
    }

    // 5. Agua - Día 18 de meses impares (JS even months)
    if (day === 18 && month % 2 === 0) {
      const waterAmount = Math.round(rand.range(250, 350)) * 100;
      currentBBVA -= waterAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_bbva",
        description: "SACMEX - Recibo de Agua",
        subDescription: "Servicio de agua potable bimestral",
        category: "Servicios",
        categoryIcon: "💧",
        categoryIconBg: "#f5f3ff",
        categoryIconColor: "#8b5cf6",
        type: "expense",
        typeLabel: "Gasto",
        amount: waterAmount,
        paymentMethod: "Débito Automático",
        paymentMethodSub: "",
        logoBg: "#00B2EE",
        createdAt: new Date(d),
      });
    }

    // C. Suscripciones Mensuales (Tarjeta de Crédito)
    // 1. Netflix (Día 12)
    if (isDay12) {
      const netflixAmount = 21900;
      currentVisa += netflixAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: "Netflix - Streaming",
        subDescription: "Suscripción mensual",
        category: "Entretenimiento",
        categoryIcon: "🎬",
        categoryIconBg: "#f3e8ff",
        categoryIconColor: "#8b5cf6",
        type: "expense",
        typeLabel: "Gasto",
        amount: netflixAmount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#141414",
        createdAt: new Date(d),
      });
    }

    // 2. YouTube Premium (Día 14)
    if (isDay14) {
      const ytAmount = 11900;
      currentVisa += ytAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: "YouTube Premium",
        subDescription: "Suscripción mensual",
        category: "Entretenimiento",
        categoryIcon: "🎬",
        categoryIconBg: "#f3e8ff",
        categoryIconColor: "#8b5cf6",
        type: "expense",
        typeLabel: "Gasto",
        amount: ytAmount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#FF0000",
        createdAt: new Date(d),
      });
    }

    // 3. Spotify (Día 20)
    if (isDay20) {
      const spotifyAmount = 12900;
      currentVisa += spotifyAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: "Spotify - Música",
        subDescription: "Suscripción mensual",
        category: "Entretenimiento",
        categoryIcon: "🎵",
        categoryIconBg: "#f3e8ff",
        categoryIconColor: "#8b5cf6",
        type: "expense",
        typeLabel: "Gasto",
        amount: spotifyAmount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#1DB954",
        createdAt: new Date(d),
      });
    }

    // 4. ChatGPT Plus (Día 22)
    if (isDay22) {
      const gptAmount = 36000;
      currentVisa += gptAmount;
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: "OpenAI ChatGPT Plus",
        subDescription: "Suscripción mensual",
        category: "Servicios",
        categoryIcon: "⚡",
        categoryIconBg: "#f5f3ff",
        categoryIconColor: "#8b5cf6",
        type: "expense",
        typeLabel: "Gasto",
        amount: gptAmount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#10a37f",
        createdAt: new Date(d),
      });
    }

    // D. Transacciones Diarias (Probabilísticas, ~4 por día en promedio)
    // 1. Café / Desayuno
    const cafeProb = isWeekend ? 0.40 : 0.85;
    if (rand.next() < cafeProb) {
      const amount = Math.round(rand.range(60, 110)) * 100;
      currentVisa += amount;
      const desc = rand.choice(["Starbucks Café", "Café Local", "Cafetería La Selva", "Panadería y Café"]);
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: desc,
        subDescription: "Desayuno y café de la mañana",
        category: "Alimentación",
        categoryIcon: "☕",
        categoryIconBg: "#fee2e2",
        categoryIconColor: "#f43f5e",
        type: "expense",
        typeLabel: "Gasto",
        amount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#fee2e2",
        createdAt: new Date(d),
      });
    }

    // 2. Almuerzo / Comida (Lunes a Viernes 90%)
    if (!isWeekend && rand.next() < 0.90) {
      const amount = Math.round(rand.range(130, 280)) * 100;
      currentVisa += amount;
      const desc = rand.choice(["Fonda Las Margaritas", "Restaurante Ejecutivo", "Comida de Oficina", "Tacos El Rey", "Ensaladas Fresh"]);
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: desc,
        subDescription: "Almuerzo de mediodía",
        category: "Alimentación",
        categoryIcon: "🍔",
        categoryIconBg: "#fee2e2",
        categoryIconColor: "#f43f5e",
        type: "expense",
        typeLabel: "Gasto",
        amount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#fee2e2",
        createdAt: new Date(d),
      });
    }

    // 3. Transporte diario (70%)
    if (rand.next() < 0.70) {
      const amount = Math.round(rand.range(40, 150)) * 100;
      currentVisa += amount;
      const desc = rand.choice(["Viaje Uber", "DiDi Pasajero", "Estacionamiento Paseo", "Peaje Carretera"]);
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: desc,
        subDescription: "Transporte diario",
        category: "Transporte",
        categoryIcon: rand.choice(["🚗", "🚕"]),
        categoryIconBg: "#fef3c7",
        categoryIconColor: "#f59e0b",
        type: "expense",
        typeLabel: "Gasto",
        amount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#fef3c7",
        createdAt: new Date(d),
      });
    }

    // 4. Cena / Uber Eats
    const cenaProb = isThuToSun ? 0.60 : 0.30;
    if (rand.next() < cenaProb) {
      const amount = Math.round(rand.range(180, 450)) * 100;
      currentVisa += amount;
      const desc = rand.choice(["Uber Eats", "Rappi Domicilio", "Pizzería Nápoles", "Hamburguesas Premium"]);
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: desc,
        subDescription: "Cena a domicilio",
        category: "Alimentación",
        categoryIcon: rand.choice(["🍕", "🍔"]),
        categoryIconBg: "#fee2e2",
        categoryIconColor: "#f43f5e",
        type: "expense",
        typeLabel: "Gasto",
        amount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#fee2e2",
        createdAt: new Date(d),
      });
    }

    // 5. Supermercado
    const isSuperDay = (dayOfWeek === 3 && rand.next() < 0.50) || (dayOfWeek === 6 && rand.next() < 0.80);
    if (isSuperDay) {
      const amount = Math.round(rand.range(800, 2200)) * 100;
      currentVisa += amount;
      const desc = rand.choice(["Walmart Supercenter", "Soriana Híper", "City Market", "Chedraui Selecto"]);
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: desc,
        subDescription: "Despensa semanal",
        category: "Alimentación",
        categoryIcon: "🛒",
        categoryIconBg: "#fee2e2",
        categoryIconColor: "#f43f5e",
        type: "expense",
        typeLabel: "Gasto",
        amount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#fee2e2",
        createdAt: new Date(d),
      });
    }

    // 6. Gasolina (cada 8 a 11 días)
    daysSinceLastGas++;
    if (daysSinceLastGas >= 8 && (rand.next() < 0.25 || daysSinceLastGas >= 11)) {
      daysSinceLastGas = 0;
      const amount = Math.round(rand.range(750, 1000)) * 100;
      currentVisa += amount;
      const desc = rand.choice(["Gasolinera Pemex", "Gasolinera Shell", "Oxxo Gas"]);
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: desc,
        subDescription: "Carga de combustible",
        category: "Transporte",
        categoryIcon: "⛽",
        categoryIconBg: "#fef3c7",
        categoryIconColor: "#f59e0b",
        type: "expense",
        typeLabel: "Gasto",
        amount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#fef3c7",
        createdAt: new Date(d),
      });
    }

    // 7. Ocio / Entretenimiento de fin de semana (Viernes a Domingo 75%)
    if (isThuToSun && dayOfWeek !== 4 && rand.next() < 0.75) { 
      const amount = Math.round(rand.range(350, 1200)) * 100;
      currentVisa += amount;
      const desc = rand.choice(["Cinépolis VIP", "Cervecería de la Patria", "Irish Pub Bar", "Boletos Concert"]);
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: desc,
        subDescription: "Ocio de fin de semana",
        category: "Entretenimiento",
        categoryIcon: "🎉",
        categoryIconBg: "#f3e8ff",
        categoryIconColor: "#8b5cf6",
        type: "expense",
        typeLabel: "Gasto",
        amount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#f3e8ff",
        createdAt: new Date(d),
      });
    }

    // 8. Compras Discrecionales (10%)
    if (rand.next() < 0.10) {
      const amount = Math.round(rand.range(200, 1800)) * 100;
      currentVisa += amount;
      const desc = rand.choice(["Amazon México", "Mercado Libre", "ZARA Tienda", "H&M Moda"]);
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: desc,
        subDescription: "Compra discrecional",
        category: "Compras",
        categoryIcon: "🛍️",
        categoryIconBg: "#fce7f3",
        categoryIconColor: "#db2777",
        type: "expense",
        typeLabel: "Gasto",
        amount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#fce7f3",
        createdAt: new Date(d),
      });
    }

    // 9. Farmacia / Cuidado Personal (8%)
    if (rand.next() < 0.08) {
      const amount = Math.round(rand.range(100, 600)) * 100;
      currentVisa += amount;
      const desc = rand.choice(["Farmacias del Ahorro", "Farmacias Guadalajara", "Benavides", "San Pablo Farmacia"]);
      generatedTransactions.push({
        id: `t_gen_${transactionIndex++}`,
        userId: localUserId,
        accountId: "acc_visa",
        description: desc,
        subDescription: "Artículos de farmacia y salud",
        category: "Servicios",
        categoryIcon: "💊",
        categoryIconBg: "#f5f3ff",
        categoryIconColor: "#8b5cf6",
        type: "expense",
        typeLabel: "Gasto",
        amount,
        paymentMethod: "Tarjeta de crédito",
        paymentMethodSub: "•••• 9876",
        logoBg: "#f5f3ff",
        createdAt: new Date(d),
      });
    }
  }

  // Facturas de clientes (Billing)
  const invoicesData = [
    { id: "F-0001", client: "Consultoría Innova", date: "10 may 2025", due: "20 may 2025", status: "Pagada", amount: 150000 },
    { id: "F-0002", client: "Servicios TechPro", date: "12 may 2025", due: "26 may 2025", status: "Enviada", amount: 245000 },
    { id: "F-0003", client: "Diseño Creativo ABC", date: "15 may 2025", due: "30 may 2025", status: "Pagada", amount: 185000 },
    { id: "F-0004", client: "Soluciones Integrales", date: "18 may 2025", due: "05 jun 2025", status: "Enviada", amount: 95000 },
    { id: "F-0005", client: "Soporte Digital S.A.", date: "22 may 2025", due: "28 may 2025", status: "Vencida", amount: 125000 },
  ];

  // Activos e Inversiones
  const assetsData = [
    { id: "inv_a_1", name: "Apple Inc.", ticker: "AAPL", type: "Acción", typeKey: "shares", quantity: 5.5, currentValue: 175000, averageCost: 150000, averagePrice: 15000, currentPrice: 17500, logoBg: "#1a1a1a" },
    { id: "inv_a_2", name: "Tesla Inc.", ticker: "TSLA", type: "Acción", typeKey: "shares", quantity: 10, currentValue: 185000, averageCost: 200000, averagePrice: 20000, currentPrice: 18500, logoBg: "#cc0000" },
    { id: "inv_a_3", name: "Bitcoin", ticker: "BTC", type: "Criptomoneda", typeKey: "crypto", quantity: 0.05, currentValue: 320000, averageCost: 250000, averagePrice: 250000, currentPrice: 320000, logoBg: "#f59e0b" },
    { id: "inv_a_4", name: "Ethereum", ticker: "ETH", type: "Criptomoneda", typeKey: "crypto", quantity: 0.8, currentValue: 195000, averageCost: 180000, averagePrice: 180000, currentPrice: 195000, logoBg: "#8b5cf6" },
  ];

  const portfoliosData = [
    { id: "port_1", name: "Portafolio Crecimiento", value: 360000, performance: 12.5, sparkData: [10, 11, 11.5, 12, 12.5] },
    { id: "port_2", name: "Estrategia Retiro", value: 415000, performance: 9.8, sparkData: [8.5, 9, 9.2, 9.5, 9.8] },
  ];

  // Calcular presupuestos "used" para el mes corriente (Junio 2026)
  const currentMonthExpenses = generatedTransactions.filter((t: any) => {
    const d = new Date(t.createdAt);
    return t.type === 'expense' && d.getFullYear() === 2026 && d.getMonth() === 5; 
  });

  for (const b of budgetsData) {
    const totalUsed = currentMonthExpenses
      .filter((t: any) => t.category === b.label)
      .reduce((sum: number, t: any) => sum + t.amount, 0);
    b.used = totalUsed;
  }

  // 4. Actualizar balances de cuentas finales con los valores computados de la simulación
  accountsData[0].balance = currentBBVA;
  accountsData[1].balance = -currentVisa; 
  accountsData[2].balance = currentAhorros;

  // Insertar balances finales en Neon Postgres
  if (!pgFailed) {
      try {
        console.log("Insertando cuentas en Postgres...");
        for (const a of accountsData) {
          await db.insert(accounts).values({
            id: a.id,
            userId: localUserId,
            name: a.name,
            number: a.id === "acc_bbva" ? "•••• 4567" : a.id === "acc_visa" ? "•••• 9876" : "•••• 1234",
            type: a.type,
            typeVariant: a.typeVariant as any,
            institution: a.institution,
            balance: a.balance,
            currency: a.currency,
            bankLogoBg: a.bankLogoBg,
            bankLogoContent: a.bankLogoContent,
          });
        }

        console.log("Insertando presupuestos...");
        for (const b of budgetsData) {
          await db.insert(budgets).values({
            id: b.id,
            userId: localUserId,
            label: b.label,
            used: b.used,
            limit: b.limit,
            color: b.color,
          });
        }

        console.log("Insertando metas...");
        for (const g of goalsData) {
          await db.insert(goals).values({
            id: g.id,
            userId: localUserId,
            name: g.name,
            current: g.current,
            total: g.total,
            color: g.color,
            tag: g.tag,
            date: g.date,
            emoji: g.emoji,
          });
        }

        console.log("Insertando widgets...");
        for (const w of widgetsData) {
          await db.insert(widgets).values({
            id: w.id,
            userId: localUserId,
            type: w.type,
            title: w.title,
            description: w.description,
            icon: w.icon,
            gridW: w.gridW,
            gridH: w.gridH,
            order: w.order,
            visible: w.visible,
          });
        }

        console.log("Insertando integraciones...");
        for (const i of integrationsData) {
          await db.insert(integrations).values({
            id: i.id,
            userId: localUserId,
            name: i.name,
            icon: i.icon,
            description: i.description,
            category: i.category,
            connected: i.connected,
            status: i.status,
          });
        }

        console.log("Insertando facturas...");
        for (const inv of invoicesData) {
          await db.insert(invoices).values({
            id: inv.id,
            userId: localUserId,
            client: inv.client,
            date: inv.date,
            due: inv.due,
            status: inv.status as any,
            amount: inv.amount,
          });
        }

        console.log("Insertando activos de inversión...");
        for (const asset of assetsData) {
          const gain = asset.currentValue - asset.averageCost;
          const performance = Number(((gain / asset.averageCost) * 100).toFixed(2));
          await db.insert(investmentAssets).values({
            id: asset.id,
            userId: localUserId,
            name: asset.name,
            ticker: asset.ticker,
            type: asset.type,
            typeKey: asset.typeKey,
            quantity: asset.quantity,
            currentValue: asset.currentValue,
            averageCost: asset.averageCost,
            averagePrice: asset.averagePrice,
            currentPrice: asset.currentPrice,
            gain,
            performance,
            logoBg: asset.logoBg,
          });
        }

        console.log("Insertando portafolios...");
        for (const port of portfoliosData) {
          await db.insert(investmentPortfolios).values({
            id: port.id,
            userId: localUserId,
            name: port.name,
            value: port.value,
            performance: port.performance,
            sparkData: port.sparkData.map(Math.round),
          });
        }

        // Insertar las transacciones simuladas por lote
        console.log(`Insertando ${generatedTransactions.length} transacciones en Postgres...`);
        const chunkSize = 100;
        for (let i = 0; i < generatedTransactions.length; i += chunkSize) {
          const chunk = generatedTransactions.slice(i, i + chunkSize);
          await db.insert(transactions).values(chunk);
        }
      } catch (e) {
        console.warn("Fallo al insertar datos en Postgres:", e);
      }
    }

  // 5. ESCRIBIR EXACTAMENTE LOS MISMOS DATOS EN db.json LOCAL
  console.log("Sincronizando db.json local...");
  const dbJsonData = {
    profile: userProfile,
    accounts: accountsData.map(a => ({ ...a, balance: a.balance / 100 })),
    budgets: budgetsData.map(b => ({ ...b, limit: b.limit / 100, used: b.used / 100 })),
    goals: goalsData.map(g => ({ ...g, current: g.current / 100, total: g.total / 100 })),
    widgets: widgetsData,
    integrations: integrationsData,
    billing: {
      metrics: {
        invoiced: invoicesData.reduce((sum: number, inv: any) => sum + inv.amount, 0) / 100,
        collected: invoicesData.filter((inv: any) => inv.status === 'Pagada').reduce((sum: number, inv: any) => sum + inv.amount, 0) / 100,
        pending: invoicesData.filter((inv: any) => inv.status !== 'Pagada').reduce((sum: number, inv: any) => sum + inv.amount, 0) / 100,
        count: invoicesData.length
      },
      invoices: invoicesData.map((inv: any) => ({ ...inv, amount: inv.amount / 100 }))
    },
    investments: {
      assets: assetsData.map((asset: any) => {
        const gain = asset.currentValue - asset.averageCost;
        const performance = Number(((gain / asset.averageCost) * 100).toFixed(2));
        return {
          ...asset,
          currentValue: asset.currentValue / 100,
          averageCost: asset.averageCost / 100,
          averagePrice: asset.averagePrice ? asset.averagePrice / 100 : null,
          currentPrice: asset.currentPrice ? asset.currentPrice / 100 : null,
          gain: gain / 100,
          performance
        };
      }),
      allocation: [
        { name: "Acciones", percentage: 40, value: 3600, color: "#3b82f6" },
        { name: "Criptomonedas", percentage: 60, value: 5150, color: "#f59e0b" },
      ],
      portfolios: portfoliosData.map((p: any) => ({ ...p, value: p.value / 100 })),
      evolution: [
        { date: "Ene", value: 20000 },
        { date: "Feb", value: 22000 },
        { date: "Mar", value: 25000 },
      ]
    },
    transactions: generatedTransactions.map((t: any) => ({
      id: t.id,
      date: formatDateJson(t.createdAt),
      description: t.description,
      subDescription: t.subDescription,
      account: t.accountId === "acc_bbva" ? "Cuenta Corriente" : t.accountId === "acc_visa" ? "Tarjeta de Crédito" : "Cuenta de Ahorros",
      accountSub: t.accountId === "acc_bbva" ? "•••• 4567" : t.accountId === "acc_visa" ? "•••• 9876" : "•••• 1234",
      category: t.category,
      categoryIcon: t.categoryIcon,
      categoryIconBg: t.categoryIconBg,
      categoryIconColor: t.categoryIconColor,
      type: t.type,
      typeLabel: t.typeLabel,
      amount: t.type === 'expense' ? -(t.amount / 100) : (t.amount / 100),
      paymentMethod: t.paymentMethod,
      paymentMethodSub: t.paymentMethodSub,
      logoBg: t.logoBg
    }))
  };

  const dbJsonPath = path.join(process.cwd(), 'src/shared/db/db.json');
  fs.writeFileSync(dbJsonPath, JSON.stringify(dbJsonData, null, 2), 'utf-8');

  console.log("=== ¡SIEMBRA DE DATOS HISTÓRICOS COMPLETADA CON ÉXITO! ===");
}

seedHistory().catch(console.error);
