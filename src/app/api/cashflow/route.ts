import { NextResponse } from 'next/server';
import { getDb } from '@/shared/db/db';

export async function GET() {
  try {
    const db = getDb();
    const dbCashflow = db.cashflow || [];

    const cashflow = {
      points: dbCashflow,
      monthly: [
        { month: "Dic", ingresos: 10500, gastos: 8200, ahorro: 2300 },
        { month: "Ene", ingresos: 14200, gastos: 10000, ahorro: 4200 },
        { month: "Feb", ingresos: 16800, gastos: 11500, ahorro: 5300 },
        { month: "Mar", ingresos: 20100, gastos: 14200, ahorro: 5900 },
        { month: "Abr", ingresos: 22400, gastos: 15800, ahorro: 6600 },
        { month: "May", ingresos: 24650, gastos: 16380, ahorro: 8270 }
      ],
      waterfall: [
        { name: "Saldo inicial", value: 24650, displayValue: "$24,650", type: "initial" },
        { name: "Gastos", value: -16380, displayValue: "-$16,380", type: "expense" },
        { name: "Ingresos div.", value: 1280, displayValue: "+$1,280", type: "income" },
        { name: "Otros ingresos", value: 1950, displayValue: "+$1,950", type: "income" },
        { name: "Saldo final", value: 7890, displayValue: "$7,890", type: "final" }
      ],
      categories: [
        { name: "Vivienda", value: 4598.40, percentage: 28, color: "#3b82f6" },
        { name: "Alimentación", value: 2784.60, percentage: 17, color: "#10b981" },
        { name: "Transporte", value: 2295.20, percentage: 14, color: "#f59e0b" },
        { name: "Entretenimiento", value: 1802.80, percentage: 11, color: "#f43f5e" },
        { name: "Servicios", value: 1638.00, percentage: 10, color: "#8b5cf6" },
        { name: "Salud", value: 1310.40, percentage: 8, color: "#34d399" },
        { name: "Otros", value: 1950.60, percentage: 12, color: "#cbd5e1" }
      ],
      accounts: [
        { name: "Cuenta Corriente", bank: "BBVA", type: "checking", ingresos: 14250.00, gastos: 8450.00, neto: 5800.00, logoBg: "#004481" },
        { name: "Tarjeta de Crédito", bank: "Visa", type: "credit", ingresos: 0.00, gastos: 3250.00, neto: -3250.00, logoBg: "#eb5757" },
        { name: "Cuenta de Ahorros", bank: "Ahorro", type: "savings", ingresos: 6800.00, gastos: 1480.00, neto: 5320.00, logoBg: "#e63946" },
        { name: "Inversiones", bank: "Broker", type: "investment", ingresos: 1600.00, gastos: 0.00, neto: 1600.00, logoBg: "#1db954" }
      ],
      topGastos: [
        { name: "Renta / Hipoteca", value: 2950.00, percentage: 18, color: "#f59e0b", icon: "🏠", bg: "#eff6ff" },
        { name: "Supermercado", value: 1850.00, percentage: 11, color: "#f59e0b", icon: "🛒", bg: "#ecfdf5" },
        { name: "Restaurantes", value: 1430.00, percentage: 9, color: "#f59e0b", icon: "🍽️", bg: "#fff1f2" },
        { name: "Transporte", value: 1250.00, percentage: 8, color: "#f59e0b", icon: "🚗", bg: "#fef3c7" },
        { name: "Servicios públicos", value: 980.00, percentage: 6, color: "#f59e0b", icon: "⚡", bg: "#f5f3ff" }
      ]
    };

    return NextResponse.json(cashflow);
  } catch (error) {
    console.error("GET cashflow error:", error);
    return NextResponse.json({ error: "Failed to fetch cashflow data" }, { status: 500 });
  }
}
