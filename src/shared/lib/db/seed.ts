import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());

import { dbPool as db } from './index';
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
import bcrypt from 'bcryptjs';

function parseTxDate(dateStr: string): Date {
  const months: Record<string, number> = {
    'ene': 0, 'feb': 1, 'mar': 2, 'abr': 3, 'may': 4, 'jun': 5,
    'jul': 6, 'ago': 7, 'sep': 8, 'oct': 9, 'nov': 10, 'dic': 11
  };
  const parts = dateStr.toLowerCase().split(' ');
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = months[parts[1]] !== undefined ? months[parts[1]] : 0;
    const year = parseInt(parts[2], 10);
    return new Date(year, month, day);
  }
  return new Date();
}

async function seed() {
  const jsonPath = path.join(process.cwd(), 'src/shared/db/db.json');
  if (!fs.existsSync(jsonPath)) {
    console.log("No existe db.json, abortando seed.");
    return;
  }

  const raw = fs.readFileSync(jsonPath, 'utf-8');
  const data = JSON.parse(raw);

  const localUserId = "usr_local_dev";
  const p = data.profile || {};
  const hashedPassword = await bcrypt.hash("12345678", 10);

  console.log("Insertando/Actualizando usuario base...");
  await db.insert(users).values({
    id: localUserId,
    name: p.name || "Usuario Local Dev",
    email: p.email || "dev@finanzasmock.local",
    password: hashedPassword,
    phone: p.phone || null,
    currency: p.currency || "Peso mexicano (MXN)",
    timezone: p.timezone || "(GMT-06:00) Ciudad de México",
    bio: p.bio || null,
    theme: p.theme || "Oscuro",
    defaultView: p.defaultView || "Dashboard",
    fastLogin: p.fastLogin !== undefined ? p.fastLogin : true,
    weeklyStart: p.weeklyStart || "Lunes",
    dateFormat: p.dateFormat || "DD/MM/YYYY",
    numberFormat: p.numberFormat || "1,234.56",
    roundAmounts: p.roundAmounts !== undefined ? p.roundAmounts : false,
    includeTransfers: p.includeTransfers !== undefined ? p.includeTransfers : true,
    defaultAccount: p.defaultAccount || null,
    planName: p.planName || "Pro",
    planBilling: p.planBilling || "mensual",
    planNextCharge: p.planNextCharge || "15 jun 2024",
  }).onConflictDoUpdate({
    target: users.id,
    set: {
      name: p.name || "Usuario Local Dev",
      email: p.email || "dev@finanzasmock.local",
      password: hashedPassword,
      phone: p.phone || null,
      currency: p.currency || "Peso mexicano (MXN)",
      timezone: p.timezone || "(GMT-06:00) Ciudad de México",
      bio: p.bio || null,
      theme: p.theme || "Oscuro",
      defaultView: p.defaultView || "Dashboard",
      fastLogin: p.fastLogin !== undefined ? p.fastLogin : true,
      weeklyStart: p.weeklyStart || "Lunes",
      dateFormat: p.dateFormat || "DD/MM/YYYY",
      numberFormat: p.numberFormat || "1,234.56",
      roundAmounts: p.roundAmounts !== undefined ? p.roundAmounts : false,
      includeTransfers: p.includeTransfers !== undefined ? p.includeTransfers : true,
      defaultAccount: p.defaultAccount || null,
      planName: p.planName || "Pro",
      planBilling: p.planBilling || "mensual",
      planNextCharge: p.planNextCharge || "15 jun 2024",
    }
  });

  const accountByName = new Map<string, string>();
  if (data.accounts?.length) {
    console.log(`Migrando ${data.accounts.length} cuentas...`);
    for (const a of data.accounts) {
      accountByName.set(a.name, a.id);
      await db.insert(accounts).values({
        id: a.id,
        userId: localUserId,
        name: a.name,
        number: a.number || "0000000000",
        type: a.type,
        typeVariant: a.typeVariant,
        institution: a.institution,
        balance: Math.round(a.balance * 100),
        currency: a.currency,
        bankLogoBg: a.bankLogoBg || 'rgba(59, 130, 246, 0.1)',
        bankLogoContent: a.bankLogoContent || 'BK',
      }).onConflictDoNothing();
    }
  }

  if (data.budgets?.length) {
    console.log(`Migrando ${data.budgets.length} presupuestos...`);
    for (const b of data.budgets) {
      await db.insert(budgets).values({
        id: b.id,
        userId: localUserId,
        label: b.label,
        used: Math.round(b.used * 100),
        limit: Math.round(b.limit * 100),
        color: b.color,
      }).onConflictDoNothing();
    }
  }

  if (data.goals?.length) {
    console.log(`Migrando ${data.goals.length} metas...`);
    for (const g of data.goals) {
      await db.insert(goals).values({
        id: g.id,
        userId: localUserId,
        name: g.name,
        current: Math.round(g.current * 100),
        total: Math.round(g.total * 100),
        color: g.color,
        tag: g.tag,
        date: g.date,
        emoji: g.emoji || '🎯',
      }).onConflictDoNothing();
    }
  }

  if (data.widgets?.length) {
    console.log(`Migrando ${data.widgets.length} widgets del dashboard...`);
    for (const w of data.widgets) {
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
        visible: w.visible !== undefined ? w.visible : true,
      }).onConflictDoNothing();
    }
  }

  if (data.integrations?.length) {
    console.log(`Migrando ${data.integrations.length} integraciones...`);
    for (const i of data.integrations) {
      await db.insert(integrations).values({
        id: i.id,
        userId: localUserId,
        name: i.name,
        icon: i.id,
        description: i.category === 'bank' ? 'Sincronización bancaria automática' : 'Conexión de aplicación externa',
        category: i.category || 'app',
        connected: i.connected !== undefined ? i.connected : false,
        status: i.connected ? 'Conectado' : 'Desconectado',
      }).onConflictDoNothing();
    }
  }

  if (data.billing?.invoices?.length) {
    console.log(`Migrando ${data.billing.invoices.length} facturas...`);
    for (const inv of data.billing.invoices) {
      await db.insert(invoices).values({
        id: inv.id,
        userId: localUserId,
        client: inv.client,
        date: inv.date,
        due: inv.due,
        status: inv.status,
        amount: Math.round(inv.amount * 100),
      }).onConflictDoNothing();
    }
  }

  if (data.investments?.items?.length) {
    console.log(`Migrando ${data.investments.items.length} activos de inversión...`);
    for (const asset of data.investments.items) {
      await db.insert(investmentAssets).values({
        id: asset.id || `inv_a_${Math.random().toString(36).substring(2, 9)}`,
        userId: localUserId,
        name: asset.name,
        ticker: asset.ticker,
        type: asset.type,
        typeKey: asset.typeKey || 'accion',
        quantity: asset.quantity !== null && asset.quantity !== undefined ? Number(asset.quantity) : null,
        currentValue: Math.round(asset.currentValue * 100),
        averageCost: Math.round(asset.averageCost * 100),
        averagePrice: asset.averagePrice !== null && asset.averagePrice !== undefined ? Math.round(asset.averagePrice * 100) : null,
        currentPrice: asset.currentPrice !== null && asset.currentPrice !== undefined ? Math.round(asset.currentPrice * 100) : null,
        gain: Math.round(asset.gain * 100),
        performance: asset.performance !== null && asset.performance !== undefined ? Number(asset.performance) : null,
        logoBg: asset.logoBg || '#94a3b8',
      }).onConflictDoNothing();
    }
  }

  if (data.investments?.portfolios?.length) {
    console.log(`Migrando ${data.investments.portfolios.length} portafolios de inversión...`);
    let idx = 1;
    for (const port of data.investments.portfolios) {
      await db.insert(investmentPortfolios).values({
        id: `port_${idx++}`,
        userId: localUserId,
        name: port.name,
        value: Math.round(port.value * 100),
        performance: Number(port.performance || 0),
        sparkData: port.sparkData ? port.sparkData.map((v: number) => Math.round(v * 100)) : [],
      }).onConflictDoNothing();
    }
  }

  if (data.transactions?.length) {
    console.log(`Migrando ${data.transactions.length} transacciones...`);
    for (const t of data.transactions) {
      const matchingAccountId = accountByName.get(t.account) || null;
      await db.insert(transactions).values({
        id: t.id,
        userId: localUserId,
        accountId: matchingAccountId,
        description: t.description,
        subDescription: t.subDescription || '',
        category: t.category,
        categoryIcon: t.categoryIcon || '💸',
        categoryIconBg: t.categoryIconBg || '#e2e8f0',
        categoryIconColor: t.categoryIconColor || '#475569',
        type: t.type,
        typeLabel: t.typeLabel || '',
        amount: Math.round(Math.abs(t.amount) * 100),
        paymentMethod: t.paymentMethod || 'Efectivo',
        paymentMethodSub: t.paymentMethodSub || '',
        logoBg: t.logoBg || '#e2e8f0',
        createdAt: parseTxDate(t.date),
      }).onConflictDoNothing();
    }
  }

  console.log("¡Todos los datos han sido migrados y sembrados con éxito!");
}

seed()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
