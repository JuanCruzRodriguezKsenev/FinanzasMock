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

function formatDate(d: Date): string {
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const day = d.getDate();
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

async function dump() {
  console.log("Conectando a base de datos Neon vía WebSocket...");

  // 1. Fetch all records from all tables
  const [
    dbUsers,
    dbAccounts,
    dbBudgets,
    dbGoals,
    dbWidgets,
    dbInvoices,
    dbIntegrations,
    dbAssets,
    dbPortfolios,
    dbTransactions
  ] = await Promise.all([
    db.select().from(users),
    db.select().from(accounts),
    db.select().from(budgets),
    db.select().from(goals),
    db.select().from(widgets),
    db.select().from(invoices),
    db.select().from(integrations),
    db.select().from(investmentAssets),
    db.select().from(investmentPortfolios),
    db.select().from(transactions)
  ]);

  console.log("Datos recuperados de base de datos Neon. Mapeando schemas...");

  // 2. Map Drizzle rows back to original db.json structure
  const rawProfile = dbUsers.find(u => u.id === 'usr_local_dev') || dbUsers[0];
  
  const profile = rawProfile ? {
    id: rawProfile.id,
    name: rawProfile.name,
    email: rawProfile.email,
    phone: rawProfile.phone,
    currency: rawProfile.currency,
    timezone: rawProfile.timezone,
    bio: rawProfile.bio,
    theme: rawProfile.theme,
    defaultView: rawProfile.defaultView,
    fastLogin: rawProfile.fastLogin,
    weeklyStart: rawProfile.weeklyStart,
    dateFormat: rawProfile.dateFormat,
    numberFormat: rawProfile.numberFormat,
    roundAmounts: rawProfile.roundAmounts,
    includeTransfers: rawProfile.includeTransfers,
    defaultAccount: rawProfile.defaultAccount,
    planName: rawProfile.planName,
    planBilling: rawProfile.planBilling,
    planNextCharge: rawProfile.planNextCharge
  } : {};

  // Map accounts: values are divided by 100 to restore decimal values
  const mappedAccounts = dbAccounts.map(a => ({
    id: a.id,
    name: a.name,
    number: a.number,
    type: a.type,
    institution: a.institution,
    balance: a.balance ? Number(a.balance) / 100 : 0,
    bankLogoBg: a.bankLogoBg,
    bankLogoContent: a.bankLogoContent || 'BK'
  }));

  // Map budgets: limits and currents are divided by 100
  const mappedBudgets = dbBudgets.map(b => ({
    id: b.id,
    label: b.label,
    used: b.used ? Number(b.used) / 100 : 0,
    limit: b.limit ? Number(b.limit) / 100 : 0,
    color: b.color
  }));

  // Map goals: targets and currents are divided by 100
  const mappedGoals = dbGoals.map(g => ({
    id: g.id,
    name: g.name,
    current: g.current ? Number(g.current) / 100 : 0,
    total: g.total ? Number(g.total) / 100 : 0,
    color: g.color,
    tag: g.tag,
    date: g.date,
    emoji: g.emoji
  }));

  // Map widgets
  const mappedWidgets = dbWidgets.map(w => ({
    id: w.id,
    type: w.type,
    title: w.title,
    description: w.description,
    icon: w.icon,
    gridW: w.gridW,
    gridH: w.gridH,
    order: w.order,
    visible: w.visible
  })).sort((a, b) => a.order - b.order);

  // Map invoices: amount is divided by 100
  const mappedInvoices = dbInvoices.map(i => ({
    id: i.id,
    client: i.client,
    date: i.date,
    due: i.due,
    status: i.status,
    amount: i.amount ? Number(i.amount) / 100 : 0
  }));

  // Map integrations
  const mappedIntegrations = dbIntegrations.map(it => ({
    id: it.id,
    name: it.name,
    icon: it.icon,
    description: it.description,
    category: it.category,
    connected: it.connected,
    status: it.status
  }));

  // Map investments: items and portfolios
  const mappedAssets = dbAssets.map(asset => ({
    id: asset.id,
    name: asset.name,
    ticker: asset.ticker,
    type: asset.type,
    typeKey: asset.typeKey,
    quantity: asset.quantity ? Number(asset.quantity) : null,
    currentValue: asset.currentValue ? Number(asset.currentValue) / 100 : 0,
    averageCost: asset.averageCost ? Number(asset.averageCost) / 100 : 0,
    averagePrice: asset.averagePrice ? Number(asset.averagePrice) / 100 : null,
    currentPrice: asset.currentPrice ? Number(asset.currentPrice) / 100 : null,
    gain: asset.gain ? Number(asset.gain) / 100 : 0,
    performance: asset.performance ? Number(asset.performance) : null,
    logoBg: asset.logoBg
  }));

  const mappedPortfolios = dbPortfolios.map(port => ({
    name: port.name,
    value: port.value ? Number(port.value) / 100 : 0,
    performance: port.performance ? Number(port.performance) : 0,
    sparkData: port.sparkData ? port.sparkData.map(v => Number(v) / 100) : []
  }));

  // Map transactions: dates are formatted and amounts are divided by 100 (signed negative if type is expense)
  const accountIdToName = new Map(dbAccounts.map(a => [a.id, a.name]));
  const mappedTransactions = dbTransactions.map(t => {
    const rawAmt = t.amount ? Number(t.amount) / 100 : 0;
    const amount = t.type === 'expense' ? -rawAmt : rawAmt;
    const accountName = t.accountId ? accountIdToName.get(t.accountId) || 'Efectivo' : 'Efectivo';
    
    return {
      id: t.id,
      date: t.createdAt ? formatDate(new Date(t.createdAt)) : '',
      description: t.description,
      subDescription: t.subDescription || '',
      account: accountName,
      accountSub: t.paymentMethodSub || '',
      category: t.category,
      categoryIcon: t.categoryIcon || '💸',
      categoryIconBg: t.categoryIconBg || '#e2e8f0',
      categoryIconColor: t.categoryIconColor || '#475569',
      type: t.type,
      typeLabel: t.typeLabel || '',
      amount,
      paymentMethod: t.paymentMethod || 'Efectivo',
      paymentMethodSub: t.paymentMethodSub || '',
      logoBg: t.logoBg || '#e2e8f0'
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // sort new to old

  // 3. Assemble JSON file
  const fullJson = {
    profile,
    accounts: mappedAccounts,
    budgets: mappedBudgets,
    goals: mappedGoals,
    widgets: mappedWidgets,
    billing: {
      invoices: mappedInvoices
    },
    integrations: mappedIntegrations,
    investments: {
      items: mappedAssets,
      evolution: [
        { date: "Ene", value: 48000 },
        { date: "Feb", value: 49500 },
        { date: "Mar", value: 47200 },
        { date: "Abr", value: 51000 },
        { date: "May", value: 52400 },
        { date: "Jun", value: 55000 }
      ],
      portfolios: mappedPortfolios
    },
    transactions: mappedTransactions
  };

  const jsonPath = path.join(process.cwd(), 'src/shared/db/db.json');
  fs.writeFileSync(jsonPath, JSON.stringify(fullJson, null, 2), 'utf-8');

  console.log(`¡DUMP COMPLETADO! Se exportaron ${mappedTransactions.length} transacciones y todas las entidades de Neon.`);
}

dump()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Error al exportar datos:", err);
    process.exit(1);
  });
