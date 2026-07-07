import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'src/shared/db/db.json');

export interface Transaction {
    id: string;
    date: string;
    description: string;
    subDescription: string;
    account: string;
    accountSub: string;
    category: string;
    categoryIcon: string;
    categoryIconBg: string;
    categoryIconColor: string;
    type: 'income' | 'expense' | 'transfer';
    typeLabel: string;
    amount: number;
    paymentMethod: string;
    paymentMethodSub?: string;
    logoBg: string;
}

export interface Account {
    id: string;
    name: string;
    number: string;
    type: string;
    typeVariant: 'primary' | 'success' | 'warning';
    institution: string;
    balance: number;
    currency: string;
    updatedAt: string;
    bankLogoBg: string;
    bankLogoContent: string;
}

export interface Budget {
    id: string;
    label: string;
    used: number;
    limit: number;
    color: string;
}

export interface Goal {
    id: string;
    name: string;
    current: number;
    total: number;
    color: string;
    tag: string;
    date: string;
    emoji?: string;
}

export interface Metrics {
    saldoTotal: number;
    ingresos: number;
    gastos: number;
    ahorro: number;
    saldoTrend: number[];
    ingresosTrend: number[];
    gastosTrend: number[];
    ahorroTrend: number[];
    invoicedTrend: number[];
    transactionCount?: number;
}

export interface CashflowPoint {
    name: string;
    ingresos: number;
    gastos: number;
    ahorro: number;
}

export interface DashboardWidget {
    id: string;
    type: string;
    title: string;
    description: string;
    icon: string;
    gridW: number;
    gridH: number;
    order: number;
    visible: boolean;
}

export interface ProfileData {
    name: string;
    email: string;
    phone: string;
    currency: string;
    timezone: string;
    bio: string;
    theme: string;
    defaultView: string;
    fastLogin: boolean;
    weeklyStart: string;
    dateFormat: string;
    numberFormat: string;
    roundAmounts: boolean;
    includeTransfers: boolean;
    defaultAccount: string;
    planName?: string;
    planBilling?: string;
    planNextCharge?: string;
}

export interface DatabaseSchema {
    transactions: Transaction[];
    accounts: Account[];
    budgets: Budget[];
    goals: Goal[];
    metrics: Metrics;
    cashflow: CashflowPoint[];
    widgets: DashboardWidget[];
    profile?: ProfileData;
}

// Default fallback data matching db.json initial state
const DEFAULT_DATA: DatabaseSchema = {
    transactions: [],
    accounts: [],
    budgets: [],
    goals: [],
    metrics: {
        saldoTotal: 0,
        ingresos: 0,
        gastos: 0,
        ahorro: 0,
        saldoTrend: [100, 100],
        ingresosTrend: [100, 100],
        gastosTrend: [100, 100],
        ahorroTrend: [100, 100],
        invoicedTrend: [100, 100],
        transactionCount: 0
    },
    cashflow: [],
    widgets: []
};

export function getDb(): DatabaseSchema {
    try {
        if (!fs.existsSync(DB_FILE)) {
            fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
            // If the file is not created, we can let it fail or write empty,
            // but we created src/shared/db/db.json so it will exist.
            fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DATA, null, 2), 'utf-8');
            return DEFAULT_DATA;
        }
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(fileContent) as DatabaseSchema;
    } catch (error) {
        console.error("Error reading database file", error);
        return DEFAULT_DATA;
    }
}

export function saveDb(data: DatabaseSchema): void {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
        console.error("Error writing database file", error);
    }
}

/**
 * Agrega una transacción y realiza la cascada de actualizaciones automáticas
 */
export function addTransaction(txnData: Omit<Transaction, 'id' | 'date'>): Transaction {
    const db = getDb();
    
    // Generar ID y fecha actual formateada
    const now = new Date();
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const formattedDate = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    
    const newTxn: Transaction = {
        ...txnData,
        id: 't' + (db.transactions.length + 1) + '_' + Math.random().toString(36).substr(2, 4),
        date: formattedDate
    };
    
    // 1. Agregar a la lista de transacciones (al inicio)
    db.transactions.unshift(newTxn);
    
    const absAmount = Math.abs(newTxn.amount);
    
    // 2. Actualizar el saldo de la cuenta correspondiente
    const targetAccount = db.accounts.find(a => a.name === newTxn.account);
    if (targetAccount) {
        if (newTxn.type === 'income') {
            targetAccount.balance += absAmount;
        } else {
            targetAccount.balance -= absAmount;
        }
        targetAccount.updatedAt = `Hoy, ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`;
    }
    
    // 3. Actualizar presupuestos (si es un gasto)
    if (newTxn.type === 'expense') {
        const budgetItem = db.budgets.find(b => b.label.toLowerCase() === newTxn.category.toLowerCase());
        if (budgetItem) {
            budgetItem.used += absAmount;
        }
    }
    
    // 4. Actualizar métricas del mes
    if (newTxn.type === 'income') {
        db.metrics.ingresos += absAmount;
        db.metrics.saldoTotal += absAmount;
    } else if (newTxn.type === 'expense') {
        db.metrics.gastos += absAmount;
        db.metrics.saldoTotal -= absAmount;
    } else if (newTxn.type === 'transfer') {
        // En transferencia, el saldo global no cambia si es interna, pero si es egreso disminuye del total
        db.metrics.saldoTotal -= absAmount;
    }
    db.metrics.ahorro = db.metrics.ingresos - db.metrics.gastos;
    db.metrics.transactionCount = (db.metrics.transactionCount || 128) + 1;
    
    // Actualizar los trends (añadir ligera variación basada en la transacción para mantener el sparkline vivo)
    db.metrics.saldoTrend.push(db.metrics.saldoTotal);
    db.metrics.ingresosTrend.push(db.metrics.ingresos);
    db.metrics.gastosTrend.push(db.metrics.gastos);
    db.metrics.ahorroTrend.push(db.metrics.ahorro);
    
    // Limitar los arrays de tendencias a los últimos 12 puntos
    if (db.metrics.saldoTrend.length > 12) db.metrics.saldoTrend.shift();
    if (db.metrics.ingresosTrend.length > 12) db.metrics.ingresosTrend.shift();
    if (db.metrics.gastosTrend.length > 12) db.metrics.gastosTrend.shift();
    if (db.metrics.ahorroTrend.length > 12) db.metrics.ahorroTrend.shift();

    // 5. Actualizar el último punto del gráfico de flujo de caja (CashflowChart)
    if (db.cashflow.length > 0) {
        const lastPoint = db.cashflow[db.cashflow.length - 1];
        if (newTxn.type === 'income') {
            lastPoint.ingresos += absAmount;
        } else if (newTxn.type === 'expense') {
            lastPoint.gastos += absAmount;
        }
        lastPoint.ahorro = lastPoint.ingresos - lastPoint.gastos;
    }
    
    saveDb(db);
    return newTxn;
}

/**
 * Agrega una cuenta bancaria/inversión y actualiza el saldo total
 */
export function addAccount(accData: Omit<Account, 'id' | 'updatedAt'>): Account {
    const db = getDb();
    
    const newAcc: Account = {
        ...accData,
        id: 'a' + (db.accounts.length + 1) + '_' + Math.random().toString(36).substr(2, 4),
        updatedAt: 'Hace un momento'
    };
    
    db.accounts.push(newAcc);
    
    // Sumar el saldo de la nueva cuenta al saldo global
    db.metrics.saldoTotal += newAcc.balance;
    db.metrics.saldoTrend.push(db.metrics.saldoTotal);
    if (db.metrics.saldoTrend.length > 12) db.metrics.saldoTrend.shift();
    
    saveDb(db);
    return newAcc;
}
