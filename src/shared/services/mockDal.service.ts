import { IDalService, ExtendedMetrics, Subscription } from './types';
import fs from 'fs/promises';
import path from 'path';
import { Account, Budget, Goal, Transaction, DashboardWidget, ProfileData } from '@/shared/db/db';
import { Result, ok, err, databaseError, notFoundError } from '@/shared/lib/result';

const DB_PATH = path.join(process.cwd(), 'src/shared/db/db.json');

async function readJsonDb() {
  const data = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

async function writeJsonDb(data: any) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export class MockDalService implements IDalService {
  async getAccounts(): Promise<Result<Account[]>> {
    try {
      const db = await readJsonDb();
      return ok(db.accounts || []);
    } catch (error) {
      return err(databaseError("No se pudieron cargar las cuentas de la base de datos.", error));
    }
  }

  async createAccount(account: Omit<Account, 'id' | 'updatedAt' | 'bankLogoBg' | 'bankLogoContent'>): Promise<Result<Account>> {
    try {
      const db = await readJsonDb();
      const newAccount: Account = {
        ...account,
        id: `acc_${Math.random().toString(36).substring(2, 9)}`,
        updatedAt: new Date().toLocaleDateString('es-ES'),
        bankLogoBg: 'rgba(59, 130, 246, 0.1)',
        bankLogoContent: account.institution.substring(0, 2).toUpperCase()
      } as Account;
      db.accounts = [...(db.accounts || []), newAccount];
      await writeJsonDb(db);
      return ok(newAccount);
    } catch (error) {
      return err(databaseError("No se pudo crear la cuenta en la base de datos.", error));
    }
  }

  async getBudgets(): Promise<Result<Budget[]>> {
    try {
      const db = await readJsonDb();
      return ok(db.budgets || []);
    } catch (error) {
      return err(databaseError("No se pudieron cargar los presupuestos de la base de datos.", error));
    }
  }

  async createBudget(budget: Omit<Budget, 'id' | 'used'>): Promise<Result<Budget>> {
    try {
      const db = await readJsonDb();
      const newBudget: Budget = {
        ...budget,
        id: `b_${Math.random().toString(36).substring(2, 9)}`,
        used: 0
      };
      db.budgets = [...(db.budgets || []), newBudget];
      await writeJsonDb(db);
      return ok(newBudget);
    } catch (error) {
      return err(databaseError("No se pudo crear el presupuesto en la base de datos.", error));
    }
  }

  async getGoals(): Promise<Result<Goal[]>> {
    try {
      const db = await readJsonDb();
      return ok(db.goals || []);
    } catch (error) {
      return err(databaseError("No se pudieron cargar las metas de la base de datos.", error));
    }
  }

  async createGoal(goal: Omit<Goal, 'id' | 'current'> & { current?: number }): Promise<Result<Goal>> {
    try {
      const db = await readJsonDb();
      const newGoal: Goal = {
        ...goal,
        id: `g_${Math.random().toString(36).substring(2, 9)}`,
        current: goal.current !== undefined ? Number(goal.current) : 0
      };
      db.goals = [...(db.goals || []), newGoal];
      await writeJsonDb(db);
      return ok(newGoal);
    } catch (error) {
      return err(databaseError("No se pudo crear la meta en la base de datos.", error));
    }
  }

  async updateGoalCurrent(id: string, current: number): Promise<Result<Goal>> {
    try {
      const db = await readJsonDb();
      const goals = db.goals || [];
      const index = goals.findIndex((g: any) => g.id === id);
      if (index === -1) {
        return err(databaseError("Meta de ahorro no encontrada."));
      }
      goals[index].current = current;
      await writeJsonDb(db);
      return ok(goals[index]);
    } catch (error) {
      return err(databaseError("No se pudo actualizar el progreso de la meta.", error));
    }
  }

  async getTransactions(limit?: number): Promise<Result<Transaction[]>> {
    try {
      const db = await readJsonDb();
      let txns = db.transactions || [];
      if (limit) {
        txns = txns.slice(0, limit);
      }
      return ok(txns);
    } catch (error) {
      return err(databaseError("Error cargando transacciones.", error));
    }
  }

  async createTransaction(txn: Omit<Transaction, 'id' | 'date' | 'accountSub' | 'categoryIcon' | 'categoryIconBg' | 'categoryIconColor' | 'logoBg'>): Promise<Result<Transaction>> {
    try {
      const db = await readJsonDb();
      const newTxn: Transaction = {
        ...txn,
        id: `t_${Math.random().toString(36).substring(2, 9)}`,
        date: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }),
        accountSub: '•••• 1234',
        categoryIcon: '💸',
        categoryIconBg: '#f3e8ff',
        categoryIconColor: '#8b5cf6',
        logoBg: '#f3e8ff'
      } as Transaction;
      db.transactions = [newTxn, ...(db.transactions || [])];
      await writeJsonDb(db);
      return ok(newTxn);
    } catch (error) {
      return err(databaseError("No se pudo registrar la transacción en la base de datos.", error));
    }
  }

  async getMetrics(): Promise<Result<ExtendedMetrics>> {
    try {
      const db = await readJsonDb();
      const accountsList = db.accounts || [];
      const transactionsList = db.transactions || [];

      const totalBalance = accountsList.reduce((sum: number, acc: any) => sum + acc.balance, 0);

      // Get the list of last 12 months ending with the current month
      const today = new Date();
      const monthsList: { year: number; month: number; key: string }[] = [];
      for (let i = 11; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const year = d.getFullYear();
        const month = d.getMonth();
        const key = `${year}-${String(month + 1).padStart(2, '0')}`;
        monthsList.push({ year, month, key });
      }

      // Filter and aggregate transactions per month
      const startOfPeriod = new Date(monthsList[0].year, monthsList[0].month, 1);
      const parseJsonDate = (dateStr: string): Date => {
        const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
        const parts = dateStr.split(' ');
        if (parts.length === 3) {
          const day = parseInt(parts[0], 10);
          const monthIdx = months.indexOf(parts[1].toLowerCase());
          const year = parseInt(parts[2], 10);
          if (monthIdx !== -1 && !isNaN(day) && !isNaN(year)) {
            return new Date(year, monthIdx, day);
          }
        }
        return new Date(dateStr); // Fallback
      };

      const filteredTxns = transactionsList.filter((t: any) => parseJsonDate(t.date) >= startOfPeriod);

      const monthData = new Map<string, { ingresos: number; gastos: number }>();
      for (const m of monthsList) {
        monthData.set(m.key, { ingresos: 0, gastos: 0 });
      }

      for (const txn of filteredTxns) {
        const date = parseJsonDate(txn.date);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (monthData.has(key)) {
          const data = monthData.get(key)!;
          const absAmt = Math.abs(txn.amount);
          if (txn.type === 'income') {
            data.ingresos += absAmt;
          } else if (txn.type === 'expense') {
            data.gastos += absAmt;
          }
        }
      }

      // Build trends (in standard values)
      const ingresosTrend: number[] = [];
      const gastosTrend: number[] = [];
      const ahorroTrend: number[] = [];

      for (const m of monthsList) {
        const data = monthData.get(m.key) || { ingresos: 0, gastos: 0 };
        ingresosTrend.push(Number(data.ingresos.toFixed(2)));
        gastosTrend.push(Number(data.gastos.toFixed(2)));
        ahorroTrend.push(Number((data.ingresos - data.gastos).toFixed(2)));
      }

      const saldoTrend: number[] = new Array(12);
      let runningBalance = totalBalance;
      saldoTrend[11] = Number(runningBalance.toFixed(2));

      for (let i = 10; i >= 0; i--) {
        const nextMonthKey = monthsList[i + 1].key;
        const nextMonthData = monthData.get(nextMonthKey) || { ingresos: 0, gastos: 0 };
        const netFlow = nextMonthData.ingresos - nextMonthData.gastos;
        runningBalance -= netFlow;
        saldoTrend[i] = Number(runningBalance.toFixed(2));
      }

      // Current month metrics
      const currentMonthKey = monthsList[11].key;
      const currentMonthData = monthData.get(currentMonthKey) || { ingresos: 0, gastos: 0 };
      const totalIngresos = currentMonthData.ingresos;
      const totalGastos = currentMonthData.gastos;
      const ahorro = totalIngresos - totalGastos;
      const saldoTotal = totalBalance;

      // Invoiced trend (aggregate from billing invoices if available, or fallback to [120, 150])
      const billing = db.billing || {};
      const billingInvoices = billing.invoices || [];
      const invoicedTrend = [120, 150, billingInvoices.reduce((sum: number, i: any) => sum + i.amount, 0)];

      const extended: ExtendedMetrics = {
        saldoTotal,
        ingresos: totalIngresos,
        gastos: totalGastos,
        ahorro,
        saldoTrend,
        ingresosTrend,
        gastosTrend,
        ahorroTrend,
        invoicedTrend,
        transactionCount: transactionsList.length,
        reports: {
          ingresosTotales: { value: totalIngresos, trend: 12.5 },
          gastosTotales: { value: totalGastos, trend: 8.2 },
          ahorroNeto: { value: ahorro, trend: 15.1 },
          tasaAhorro: { 
            value: totalIngresos > 0 ? Number(((ahorro / totalIngresos) * 100).toFixed(1)) : 0, 
            trend: 5.4 
          },
          flujoEfectivo: { value: ahorro, trend: 10.2 }
        },
        investments: {
          valorTotal: { 
            value: db.accounts?.filter((a: any) => a.type.toLowerCase().includes('invers')).reduce((sum: number, a: any) => sum + a.balance, 0) || 25000, 
            trend: 4.8 
          },
          gananciaPerdida: { value: 1200, trend: 4.8 },
          rendimientoAnual: { value: 12.5, trendAmount: 1200 },
          ingresosDividendos: { value: 350, period: "Mensual" },
          asignacionActivos: { value: db.investments?.assets?.length || 4, subtext: "Clases" }
        }
      };

      return ok(extended);
    } catch (error) {
      return err(databaseError("No se pudieron consolidar las métricas de la aplicación.", error));
    }
  }

  async getWidgets(): Promise<Result<DashboardWidget[]>> {
    try {
      const db = await readJsonDb();
      return ok(db.widgets || []);
    } catch (error) {
      return err(databaseError("Error cargando widgets.", error));
    }
  }

  async saveWidgets(widgets: DashboardWidget[]): Promise<Result<DashboardWidget[]>> {
    try {
      const db = await readJsonDb();
      db.widgets = widgets;
      await writeJsonDb(db);
      return ok(db.widgets);
    } catch (error) {
      return err(databaseError("Error guardando widgets.", error));
    }
  }

  async getProfile(): Promise<Result<ProfileData>> {
    try {
      const db = await readJsonDb();
      return ok(db.profile || {});
    } catch (error) {
      return err(databaseError("Error cargando perfil.", error));
    }
  }

  async updateProfile(profile: Partial<ProfileData>): Promise<Result<ProfileData>> {
    try {
      const db = await readJsonDb();
      db.profile = { ...(db.profile || {}), ...profile };
      await writeJsonDb(db);
      return ok(db.profile);
    } catch (error) {
      return err(databaseError("Error actualizando perfil.", error));
    }
  }

  async getBillingData(): Promise<Result<{ metrics: any; invoices: any[]; invoicedTrend: number[] }>> {
    try {
      const db = await readJsonDb();
      const billing = db.billing || { metrics: { invoiced: 0, collected: 0, pending: 0, count: 0 }, invoices: [] };
      return ok({
        metrics: billing.metrics,
        invoices: billing.invoices || [],
        invoicedTrend: db.metrics?.invoicedTrend || [],
      });
    } catch (error) {
      return err(databaseError("Error cargando facturas.", error));
    }
  }

  async createInvoice(inv: { client: string; due?: string; amount: number; status?: string }): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const billing = db.billing || { metrics: { invoiced: 0, collected: 0, pending: 0, count: 0 }, invoices: [] };
      const invoices = billing.invoices || [];

      const nextIdNum = invoices.reduce((max: number, i: any) => {
        const num = parseInt(i.id.replace('F-', ''), 10);
        return isNaN(num) ? max : Math.max(max, num);
      }, 20) + 1;
      const newId = `F-${String(nextIdNum).padStart(4, '0')}`;

      const today = new Date();
      const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
      const formattedDate = `${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;

      const newInvoice = {
        id: newId,
        client: inv.client,
        date: formattedDate,
        due: inv.due || formattedDate,
        status: inv.status || 'Enviada',
        amount: inv.amount,
      };

      invoices.unshift(newInvoice);
      
      const metrics = billing.metrics || { invoiced: 0, collected: 0, pending: 0, count: 0 };
      metrics.count = invoices.length;
      metrics.invoiced += inv.amount;
      if (inv.status === 'Pagada') {
        metrics.collected += inv.amount;
      } else {
        metrics.pending += inv.amount;
      }

      db.billing = { metrics, invoices };
      await writeJsonDb(db);

      return ok(newInvoice);
    } catch (error) {
      return err(databaseError("Error creando factura.", error));
    }
  }

  async getIntegrations(): Promise<Result<any[]>> {
    try {
      const db = await readJsonDb();
      return ok(db.integrations || []);
    } catch (error) {
      return err(databaseError("Error cargando integraciones.", error));
    }
  }

  async toggleIntegration(id: string, connected: boolean): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const index = db.integrations?.findIndex((i: any) => i.id === id);
      if (index === undefined || index === -1) return err(notFoundError("Integración no encontrada."));
      db.integrations[index].connected = connected;
      db.integrations[index].status = connected ? 'Conectado' : 'Desconectado';
      await writeJsonDb(db);
      return ok(db.integrations[index]);
    } catch (error) {
      return err(databaseError("Error modificando integración.", error));
    }
  }

  async getInvestmentsData(): Promise<Result<{ items: any[]; allocation: any[]; portfolios: any[]; evolution: any[]; events: any[] }>> {
    try {
      const db = await readJsonDb();
      const events = [
        { name: "Pago de dividendos", asset: "Apple Inc. (AAPL)", date: "15 jun", amount: 120, type: "plus" },
        { name: "Vencimiento de bono", asset: "Bonos del Tesoro USA 10Y", date: "30 jun", amount: 1028, type: "neut" }
      ];
      return ok({
        items: db.investments?.assets || [],
        allocation: db.investments?.allocation || [],
        portfolios: db.investments?.portfolios || [],
        evolution: db.investments?.evolution || [],
        events: events
      });
    } catch (error) {
      return err(databaseError("Error cargando inversiones.", error));
    }
  }

  async createInvestmentAsset(asset: { name: string; ticker: string; type: string; quantity: number; currentValue: number; averageCost: number; averagePrice: number; currentPrice: number; logoBg: string }): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const id = `inv_a_${Math.random().toString(36).substring(2, 9)}`;
      const newAsset = {
        id,
        name: asset.name,
        ticker: asset.ticker,
        type: asset.type,
        typeKey: asset.type.toLowerCase().includes('ac') ? 'shares' : 'crypto',
        quantity: asset.quantity,
        currentValue: asset.currentValue,
        averageCost: asset.averageCost,
        averagePrice: asset.averagePrice,
        currentPrice: asset.currentPrice,
        gain: asset.currentValue - asset.averageCost,
        performance: Number((((asset.currentValue - asset.averageCost) / asset.averageCost) * 100).toFixed(2)),
        logoBg: asset.logoBg,
      };
      if (!db.investments) db.investments = {};
      if (!db.investments.assets) db.investments.assets = [];
      db.investments.assets.push(newAsset);
      await writeJsonDb(db);
      return ok(newAsset);
    } catch (error) {
      return err(databaseError("Error insertando activo de inversión.", error));
    }
  }

  async getPlansAndFaqs(lang: string): Promise<Result<{ plans: any[]; faqs: any[] }>> {
    try {
      const db = await readJsonDb();
      const plans = db.plans?.[lang] || db.plans?.['es'] || [];
      const faqs = db.faqs?.[lang] || db.faqs?.['es'] || [];
      return ok({ plans, faqs });
    } catch (error) {
      return err(databaseError("Error obteniendo planes/faqs.", error));
    }
  }

  // ─── CARDS ────────────────────────────────────────────────────────
  async getCards(): Promise<Result<any[]>> {
    try {
      const db = await readJsonDb();
      return ok(db.cards || []);
    } catch (error) {
      return err(databaseError("Error cargando tarjetas.", error));
    }
  }

  async createCard(card: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const id = `card_${Math.random().toString(36).substring(2, 9)}`;
      const nowStr = new Date().toISOString();
      const newCard = {
        ...card,
        id,
        isActive: true,
        createdAt: nowStr,
        updatedAt: nowStr
      };
      db.cards = [...(db.cards || []), newCard];
      await writeJsonDb(db);
      return ok(newCard);
    } catch (error) {
      return err(databaseError("Error creando tarjeta.", error));
    }
  }

  async updateCard(id: string, card: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const cards = db.cards || [];
      const index = cards.findIndex((c: any) => c.id === id);
      if (index === -1) return err(notFoundError("Tarjeta no encontrada."));
      const updated = {
        ...cards[index],
        ...card,
        updatedAt: new Date().toISOString()
      };
      cards[index] = updated;
      db.cards = cards;
      await writeJsonDb(db);
      return ok(updated);
    } catch (error) {
      return err(databaseError("Error actualizando tarjeta.", error));
    }
  }

  async deleteCard(id: string): Promise<Result<void>> {
    try {
      const db = await readJsonDb();
      db.cards = (db.cards || []).filter((c: any) => c.id !== id);
      await writeJsonDb(db);
      return ok(undefined);
    } catch (error) {
      return err(databaseError("Error eliminando tarjeta.", error));
    }
  }

  // ─── CONTACTS ─────────────────────────────────────────────────────
  async getContacts(): Promise<Result<any[]>> {
    try {
      const db = await readJsonDb();
      return ok(db.contacts || []);
    } catch (error) {
      return err(databaseError("Error cargando contactos.", error));
    }
  }

  async createContact(contact: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const id = `cnt_${Math.random().toString(36).substring(2, 9)}`;
      const nowStr = new Date().toISOString();
      
      const methods: any[] = [];
      if (contact.initialMethodType && contact.initialMethodValue) {
        methods.push({
          id: `mth_${Math.random().toString(36).substring(2, 9)}`,
          contactId: id,
          type: contact.initialMethodType,
          value: contact.initialMethodValue,
          isDefault: true,
          isActive: true,
          createdAt: nowStr
        });
      }

      const newContact = {
        id,
        name: contact.name,
        alias: contact.alias || null,
        email: contact.email || null,
        isActive: true,
        methods,
        createdAt: nowStr,
        updatedAt: nowStr
      };
      db.contacts = [...(db.contacts || []), newContact];
      await writeJsonDb(db);
      return ok(newContact);
    } catch (error) {
      return err(databaseError("Error creando contacto.", error));
    }
  }

  async addContactMethod(method: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const contacts = db.contacts || [];
      const contactIndex = contacts.findIndex((c: any) => c.id === method.contactId);
      if (contactIndex === -1) return err(notFoundError("Contacto no encontrado."));
      
      const newMethod = {
        id: `mth_${Math.random().toString(36).substring(2, 9)}`,
        contactId: method.contactId,
        type: method.type,
        value: method.value,
        label: method.label || null,
        isDefault: method.isDefault || false,
        isActive: true,
        createdAt: new Date().toISOString()
      };

      if (!contacts[contactIndex].methods) {
        contacts[contactIndex].methods = [];
      }
      contacts[contactIndex].methods.push(newMethod);
      db.contacts = contacts;
      await writeJsonDb(db);
      return ok(newMethod);
    } catch (error) {
      return err(databaseError("Error agregando método de contacto.", error));
    }
  }

  async updateContact(id: string, contact: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const contacts = db.contacts || [];
      const index = contacts.findIndex((c: any) => c.id === id);
      if (index === -1) return err(notFoundError("Contacto no encontrado."));
      const updated = {
        ...contacts[index],
        ...contact,
        updatedAt: new Date().toISOString()
      };
      contacts[index] = updated;
      db.contacts = contacts;
      await writeJsonDb(db);
      return ok(updated);
    } catch (error) {
      return err(databaseError("Error actualizando contacto.", error));
    }
  }

  async deleteContact(id: string): Promise<Result<void>> {
    try {
      const db = await readJsonDb();
      db.contacts = (db.contacts || []).filter((c: any) => c.id !== id);
      await writeJsonDb(db);
      return ok(undefined);
    } catch (error) {
      return err(databaseError("Error eliminando contacto.", error));
    }
  }

  // ─── DEBTS ────────────────────────────────────────────────────────
  async getDebts(): Promise<Result<any[]>> {
    try {
      const db = await readJsonDb();
      return ok(db.debts || []);
    } catch (error) {
      return err(databaseError("Error cargando deudas.", error));
    }
  }

  async createDebt(debt: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const id = `debt_${Math.random().toString(36).substring(2, 9)}`;
      const nowStr = new Date().toISOString();
      const newDebt = {
        ...debt,
        id,
        isActive: true,
        createdAt: nowStr,
        updatedAt: nowStr
      };
      db.debts = [...(db.debts || []), newDebt];
      await writeJsonDb(db);
      return ok(newDebt);
    } catch (error) {
      return err(databaseError("Error creando deuda.", error));
    }
  }

  async updateDebt(id: string, debt: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const debts = db.debts || [];
      const index = debts.findIndex((d: any) => d.id === id);
      if (index === -1) return err(notFoundError("Deuda no encontrada."));
      const updated = {
        ...debts[index],
        ...debt,
        updatedAt: new Date().toISOString()
      };
      debts[index] = updated;
      db.debts = debts;
      await writeJsonDb(db);
      return ok(updated);
    } catch (error) {
      return err(databaseError("Error actualizando deuda.", error));
    }
  }

  async deleteDebt(id: string): Promise<Result<void>> {
    try {
      const db = await readJsonDb();
      db.debts = (db.debts || []).filter((d: any) => d.id !== id);
      await writeJsonDb(db);
      return ok(undefined);
    } catch (error) {
      return err(databaseError("Error eliminando deuda.", error));
    }
  }

  // ─── WEALTH ───────────────────────────────────────────────────────
  async getWealthAssets(): Promise<Result<any[]>> {
    try {
      const db = await readJsonDb();
      return ok(db.wealthAssets || []);
    } catch (error) {
      return err(databaseError("Error cargando patrimonio físico.", error));
    }
  }

  async createWealthAsset(asset: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const id = `asset_${Math.random().toString(36).substring(2, 9)}`;
      const nowStr = new Date().toISOString();
      const newAsset = {
        ...asset,
        id,
        isActive: true,
        expenses: [],
        income: [],
        createdAt: nowStr,
        updatedAt: nowStr
      };
      db.wealthAssets = [...(db.wealthAssets || []), newAsset];
      await writeJsonDb(db);
      return ok(newAsset);
    } catch (error) {
      return err(databaseError("Error creando activo físico.", error));
    }
  }

  async updateWealthAsset(id: string, asset: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const wealthAssets = db.wealthAssets || [];
      const index = wealthAssets.findIndex((w: any) => w.id === id);
      if (index === -1) return err(notFoundError("Activo no encontrado."));
      const updated = {
        ...wealthAssets[index],
        ...asset,
        updatedAt: new Date().toISOString()
      };
      wealthAssets[index] = updated;
      db.wealthAssets = wealthAssets;
      await writeJsonDb(db);
      return ok(updated);
    } catch (error) {
      return err(databaseError("Error actualizando activo físico.", error));
    }
  }

  async deleteWealthAsset(id: string): Promise<Result<void>> {
    try {
      const db = await readJsonDb();
      db.wealthAssets = (db.wealthAssets || []).filter((w: any) => w.id !== id);
      await writeJsonDb(db);
      return ok(undefined);
    } catch (error) {
      return err(databaseError("Error eliminando activo físico.", error));
    }
  }

  async createWealthAssetExpense(expense: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const wealthAssets = db.wealthAssets || [];
      const index = wealthAssets.findIndex((w: any) => w.id === expense.assetId);
      if (index === -1) return err(notFoundError("Activo no encontrado."));
      
      const newExpense = {
        id: `exp_${Math.random().toString(36).substring(2, 9)}`,
        assetId: expense.assetId,
        name: expense.name,
        type: expense.type,
        amount: expense.amount,
        currency: expense.currency,
        frequency: expense.frequency,
        nextDueDate: expense.nextDueDate,
        isActive: true,
        createdAt: new Date().toISOString()
      };

      if (!wealthAssets[index].expenses) wealthAssets[index].expenses = [];
      wealthAssets[index].expenses.push(newExpense);
      db.wealthAssets = wealthAssets;
      await writeJsonDb(db);
      return ok(newExpense);
    } catch (error) {
      return err(databaseError("Error agregando gasto al activo.", error));
    }
  }

  async createWealthAssetIncome(income: any): Promise<Result<any>> {
    try {
      const db = await readJsonDb();
      const wealthAssets = db.wealthAssets || [];
      const index = wealthAssets.findIndex((w: any) => w.id === income.assetId);
      if (index === -1) return err(notFoundError("Activo no encontrado."));
      
      const newIncome = {
        id: `inc_${Math.random().toString(36).substring(2, 9)}`,
        assetId: income.assetId,
        type: income.type,
        amount: income.amount,
        currency: income.currency,
        frequency: income.frequency,
        tenantName: income.tenantName,
        contractStart: income.contractStart,
        contractEnd: income.contractEnd,
        isActive: true,
        createdAt: new Date().toISOString()
      };

      if (!wealthAssets[index].income) wealthAssets[index].income = [];
      wealthAssets[index].income.push(newIncome);
      db.wealthAssets = wealthAssets;
      await writeJsonDb(db);
      return ok(newIncome);
    } catch (error) {
      return err(databaseError("Error agregando ingreso al activo.", error));
    }
  }

  // ─── SUBSCRIPTIONS ────────────────────────────────────────────────
  async getSubscriptions(): Promise<Result<Subscription[]>> {
    try {
      const db = await readJsonDb();
      if (!db.subscriptions) {
        const nowStr = new Date().toISOString();
        const seeds: Subscription[] = [
          { id: 'sub_1',  name: 'Adobe Creative Cloud', logoKey: 'https://logo.clearbit.com/adobe.com',   price: 54.99, billingCycle: 'monthly', color: '#FF0000', category: 'design', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_2',  name: 'Planet Fitness',        logoKey: 'https://logo.clearbit.com/planetfitness.com', price: 29.99, billingCycle: 'monthly', color: '#FFD700', category: 'fitness', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_3',  name: 'ChatGPT Plus',          logoKey: 'https://logo.clearbit.com/openai.com', price: 20.00, billingCycle: 'monthly', color: '#10A37F', category: 'productivity', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_4',  name: 'Netflix',               logoKey: 'https://logo.clearbit.com/netflix.com', price: 15.99, billingCycle: 'monthly', color: '#E50914', category: 'entertainment', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_5',  name: 'YouTube Premium',       logoKey: 'https://logo.clearbit.com/youtube.com', price: 13.99, billingCycle: 'monthly', color: '#FF0000', category: 'entertainment', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_6',  name: 'Figma',                 logoKey: 'https://logo.clearbit.com/figma.com',   price: 12.00, billingCycle: 'monthly', color: '#F24E1E', category: 'design', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_7',  name: 'Amazon Prime',          logoKey: 'https://logo.clearbit.com/amazon.com',  price: 11.58, billingCycle: 'monthly', color: '#FF9900', category: 'entertainment', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_8',  name: 'Spotify',               logoKey: 'https://logo.clearbit.com/spotify.com', price: 10.99, billingCycle: 'monthly', color: '#1DB954', category: 'entertainment', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_9',  name: 'NordVPN',               logoKey: 'https://logo.clearbit.com/nordvpn.com', price: 8.00,  billingCycle: 'monthly', color: '#4687FF', category: 'security', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_10', name: 'Disney+',               logoKey: 'https://logo.clearbit.com/disneyplus.com',  price: 8.00,  billingCycle: 'monthly', color: '#113CCF', category: 'entertainment', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_11', name: 'Notion',                logoKey: 'https://logo.clearbit.com/notion.so',  price: 8.00,  billingCycle: 'monthly', color: '#000000', category: 'productivity', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr },
          { id: 'sub_12', name: 'iCloud+',               logoKey: 'https://logo.clearbit.com/apple.com',   price: 3.00,  billingCycle: 'monthly', color: '#000000', category: 'storage', userId: 'usr_local_dev', createdAt: nowStr, updatedAt: nowStr }
        ];
        db.subscriptions = seeds;
        await writeJsonDb(db);
        return ok(seeds);
      }
      return ok(db.subscriptions);
    } catch (error) {
      return err(databaseError("Error cargando suscripciones.", error));
    }
  }

  async createSubscription(subscription: Omit<Subscription, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Result<Subscription>> {
    try {
      const db = await readJsonDb();
      const id = crypto.randomUUID();
      const nowStr = new Date().toISOString();
      const newSub: Subscription = {
        ...subscription,
        id,
        userId: "usr_local_dev",
        createdAt: nowStr,
        updatedAt: nowStr
      };
      db.subscriptions = [...(db.subscriptions || []), newSub];
      await writeJsonDb(db);
      return ok(newSub);
    } catch (error) {
      return err(databaseError("Error creando suscripción.", error));
    }
  }

  async updateSubscription(id: string, subscription: Partial<Omit<Subscription, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<Result<Subscription>> {
    try {
      const db = await readJsonDb();
      const subs: Subscription[] = db.subscriptions || [];
      const index = subs.findIndex((s: Subscription) => s.id === id);
      if (index === -1) return err(notFoundError("Suscripción no encontrada."));
      const updated = {
        ...subs[index],
        ...subscription,
        updatedAt: new Date().toISOString()
      };
      subs[index] = updated;
      db.subscriptions = subs;
      await writeJsonDb(db);
      return ok(updated);
    } catch (error) {
      return err(databaseError("Error actualizando suscripción.", error));
    }
  }

  async deleteSubscription(id: string): Promise<Result<void>> {
    try {
      const db = await readJsonDb();
      const subs: Subscription[] = db.subscriptions || [];
      db.subscriptions = subs.filter((s: Subscription) => s.id !== id);
      await writeJsonDb(db);
      return ok(undefined);
    } catch (error) {
      return err(databaseError("Error eliminando suscripción.", error));
    }
  }
}
