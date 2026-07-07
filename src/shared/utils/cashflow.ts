import type { Transaction, Account } from '@/shared/db/db';

const parseDate = (d: string): Date => {
  const partsSlash = d.split('/');
  if (partsSlash.length === 3) {
    const day = parseInt(partsSlash[0], 10);
    const month = parseInt(partsSlash[1], 10) - 1;
    const year = parseInt(partsSlash[2], 10);
    if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
      return new Date(year, month, day);
    }
  }
  
  const months: Record<string, number> = {
    'ene': 0, 'feb': 1, 'mar': 2, 'abr': 3, 'may': 4, 'jun': 5,
    'jul': 6, 'ago': 7, 'sep': 8, 'oct': 9, 'nov': 10, 'dic': 11
  };
  const parts = d.toLowerCase().split(' ');
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = months[parts[1]] !== undefined ? months[parts[1]] : 0;
    const year = parseInt(parts[2], 10);
    if (!isNaN(day) && !isNaN(year)) {
      return new Date(year, month, day);
    }
  }

  return new Date(d);
};

export function calculateCashflow(txs: Transaction[], accountsList: Account[], period = 'Mensual') {
    const today = new Date();
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    let points: any[] = [];

    if (period === 'Diario') {
      const daysList: { date: Date; key: string; label: string }[] = [];
      for (let i = 14; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const label = `${d.getDate()} ${monthNames[d.getMonth()]}`;
        daysList.push({ date: d, key, label });
      }

      points = daysList.map(d => ({
        name: d.label,
        month: d.label,
        ingresos: 0,
        gastos: 0,
        ahorro: 0,
        key: d.key
      }));

      for (const t of txs) {
        const d = parseDate(t.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const match = points.find(p => p.key === key);
        if (match) {
          const absAmt = Math.abs(t.amount);
          if (t.type === 'income') {
            match.ingresos += absAmt;
          } else if (t.type === 'expense') {
            match.gastos += absAmt;
          }
        }
      }
    } else if (period === 'Semanal') {
      const weeksList: { start: Date; end: Date; label: string }[] = [];
      for (let i = 3; i >= 0; i--) {
        const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (i + 1) * 7 + 1);
        start.setHours(0, 0, 0, 0);
        const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i * 7);
        end.setHours(23, 59, 59, 999);
        const label = `Sem ${4 - i}`;
        weeksList.push({ start, end, label });
      }

      points = weeksList.map(w => ({
        name: w.label,
        month: w.label,
        ingresos: 0,
        gastos: 0,
        ahorro: 0,
        start: w.start,
        end: w.end
      }));

      for (const t of txs) {
        const d = parseDate(t.date);
        const match = points.find(p => d >= p.start && d <= p.end);
        if (match) {
          const absAmt = Math.abs(t.amount);
          if (t.type === 'income') {
            match.ingresos += absAmt;
          } else if (t.type === 'expense') {
            match.gastos += absAmt;
          }
        }
      }
    } else {
      const monthsList: { year: number; month: number; key: string; label: string }[] = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const year = d.getFullYear();
        const month = d.getMonth();
        const key = `${year}-${String(month + 1).padStart(2, '0')}`;
        const label = monthNames[month];
        monthsList.push({ year, month, key, label });
      }

      points = monthsList.map(m => ({
        name: m.label,
        month: m.label,
        ingresos: 0,
        gastos: 0,
        ahorro: 0,
        key: m.key
      }));

      for (const t of txs) {
        const d = parseDate(t.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const match = points.find(p => p.key === key);
        if (match) {
          const absAmt = Math.abs(t.amount);
          if (t.type === 'income') {
            match.ingresos += absAmt;
          } else if (t.type === 'expense') {
            match.gastos += absAmt;
          }
        }
      }
    }

    points.forEach(p => {
      p.ahorro = Math.max(0, p.ingresos - p.gastos);
      p.ingresos = parseFloat(p.ingresos.toFixed(2));
      p.gastos = parseFloat(p.gastos.toFixed(2));
      p.ahorro = parseFloat(p.ahorro.toFixed(2));
    });

    const categorySpending: Record<string, number> = {};
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const currentMonthExpenses = txs.filter(t => t.type === 'expense' && parseDate(t.date) >= currentMonthStart);
    let totalExpenseMonth = 0;
    
    for (const t of currentMonthExpenses) {
      const amt = Math.abs(t.amount);
      categorySpending[t.category] = (categorySpending[t.category] || 0) + amt;
      totalExpenseMonth += amt;
    }

    const categoryColors: Record<string, string> = {
      'vivienda': '#3b82f6',
      'alimentación': '#10b981',
      'transporte': '#f59e0b',
      'entretenimiento': '#f43f5e',
      'servicios': '#8b5cf6',
      'ahorro': '#c084fc',
      'compras': '#cbd5e1'
    };

    const categoriesList = Object.entries(categorySpending).map(([name, val]) => ({
      name,
      value: parseFloat(val.toFixed(2)),
      percentage: totalExpenseMonth > 0 ? Math.round((val / totalExpenseMonth) * 100) : 0,
      color: categoryColors[name.toLowerCase()] || '#cbd5e1'
    })).sort((a, b) => b.value - a.value);

    const accountsMapped = accountsList.map(a => ({
      name: a.name,
      bank: a.institution,
      type: a.type === 'Inversión' ? 'investment' : a.type === 'Tarjeta de crédito' ? 'credit' : 'checking',
      ingresos: 0,
      gastos: 0,
      neto: a.balance,
      logoBg: a.bankLogoBg || '#3b82f6'
    }));

    const topGastosMapped = categoriesList.slice(0, 5).map(c => ({
      name: c.name,
      value: c.value,
      percentage: c.percentage,
      color: c.color,
      icon: c.name.toLowerCase() === 'vivienda' ? '🏠' : c.name.toLowerCase() === 'alimentación' ? '🛒' : '💸',
      bg: `${c.color}15`
    }));

    const currentMonthIncomes = txs.filter(t => t.type === 'income' && parseDate(t.date) >= currentMonthStart);
    const totalIncomeMonth = currentMonthIncomes.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const initialBalance = accountsList.reduce((sum, a) => sum + a.balance, 0) - (totalIncomeMonth - totalExpenseMonth);

    const waterfall = [
      { name: "Saldo inicial", value: parseFloat(initialBalance.toFixed(2)), displayValue: `$${initialBalance.toLocaleString()}`, type: "initial" },
      { name: "Gastos", value: parseFloat((-totalExpenseMonth).toFixed(2)), displayValue: `-$${totalExpenseMonth.toLocaleString()}`, type: "expense" },
      { name: "Ingresos", value: parseFloat(totalIncomeMonth.toFixed(2)), displayValue: `+$${totalIncomeMonth.toLocaleString()}`, type: "income" },
      { name: "Saldo final", value: parseFloat((initialBalance + totalIncomeMonth - totalExpenseMonth).toFixed(2)), displayValue: `$${(initialBalance + totalIncomeMonth - totalExpenseMonth).toLocaleString()}`, type: "final" }
    ];

    return {
      monthly: points,
      points: points,
      waterfall,
      categories: categoriesList.length > 0 ? categoriesList : [
        { name: "Sin gastos", value: 0, percentage: 0, color: "#cbd5e1" }
      ],
      accounts: accountsMapped,
      topGastos: topGastosMapped
    };
}
