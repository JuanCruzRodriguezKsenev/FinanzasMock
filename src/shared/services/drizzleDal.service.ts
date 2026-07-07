import { IDalService, ExtendedMetrics, Card, Contact, ContactMethod, Debt, WealthAsset, WealthAssetExpense, WealthAssetIncome, Subscription } from './types';
import { db, dbRead, withRLS, withTransaction } from '@/shared/lib/db';
import { users, accounts, budgets, goals, transactions, widgets, invoices, integrations, investmentAssets, investmentPortfolios, cards, contacts, contactMethods, debts, wealthAssets, wealthAssetExpenses, wealthAssetIncome, subscriptions } from '@/shared/lib/db/schema';
import { eq, and, sql, gte } from 'drizzle-orm';
import { Account, Budget, Goal, Transaction, DashboardWidget, ProfileData } from '@/shared/db/db';
import { Result, ok, err, databaseError, notFoundError } from '@/shared/lib/result';

const CURRENT_USER_ID = "usr_local_dev";

export class DrizzleDalService implements IDalService {
  async getAccounts(): Promise<Result<Account[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const result = await tx
          .select({
            id: accounts.id,
            name: accounts.name,
            number: accounts.number,
            type: accounts.type,
            typeVariant: accounts.typeVariant,
            institution: accounts.institution,
            balance: accounts.balance,
            currency: accounts.currency,
            bankLogoBg: accounts.bankLogoBg,
            bankLogoContent: accounts.bankLogoContent,
            updatedAt: sql<string>`to_char(${accounts.updatedAt}, 'DD/MM/YYYY')`,
          })
          .from(accounts);
        
        const formatted = result.map((a: any) => ({ ...a, balance: a.balance / 100 }));
        return ok(formatted as Account[]);
      } catch (error) {
        return err(databaseError("Error cargando cuentas desde Drizzle.", error));
      }
    }, { mode: "read" });
  }

  async createAccount(acc: Omit<Account, 'id' | 'updatedAt' | 'bankLogoBg' | 'bankLogoContent'>): Promise<Result<Account>> {
    return withTransaction(async (tx) => {
      try {
        const id = `acc_${Math.random().toString(36).substring(2, 9)}`;
        const bankLogoBg = 'rgba(59, 130, 246, 0.1)';
        const bankLogoContent = acc.institution.substring(0, 2).toUpperCase();

        const [newAcc] = await tx.insert(accounts).values({
          id,
          userId: CURRENT_USER_ID,
          name: acc.name,
          number: acc.number,
          type: acc.type,
          typeVariant: acc.typeVariant,
          institution: acc.institution,
          balance: acc.balance * 100,
          currency: acc.currency,
          bankLogoBg,
          bankLogoContent,
        }).returning();

        return ok({
          ...newAcc,
          balance: newAcc.balance / 100,
          updatedAt: newAcc.updatedAt.toLocaleDateString('es-ES'),
        } as Account);
      } catch (error) {
        return err(databaseError("Error insertando cuenta via Drizzle.", error));
      }
    });
  }

  async getBudgets(): Promise<Result<Budget[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const result = await tx.select().from(budgets);
        const formatted = result.map((b: any) => ({ ...b, used: b.used / 100, limit: b.limit / 100 }));
        return ok(formatted as Budget[]);
      } catch (error) {
        return err(databaseError("Error cargando presupuestos.", error));
      }
    }, { mode: "read" });
  }

  async createBudget(b: Omit<Budget, 'id' | 'used'>): Promise<Result<Budget>> {
    return withTransaction(async (tx) => {
      try {
        const id = `b_${Math.random().toString(36).substring(2, 9)}`;
        const [newBudget] = await tx.insert(budgets).values({
          id,
          userId: CURRENT_USER_ID,
          label: b.label,
          limit: b.limit * 100,
          color: b.color,
        }).returning();
        return ok({ ...newBudget, used: newBudget.used / 100, limit: newBudget.limit / 100 } as Budget);
      } catch (error) {
        return err(databaseError("Error insertando presupuesto.", error));
      }
    });
  }

  async getGoals(): Promise<Result<Goal[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const result = await tx.select().from(goals);
        const formatted = result.map((g: any) => ({ ...g, current: g.current / 100, total: g.total / 100 }));
        return ok(formatted as Goal[]);
      } catch (error) {
        return err(databaseError("Error cargando metas.", error));
      }
    }, { mode: "read" });
  }

  async createGoal(g: Omit<Goal, 'id' | 'current'> & { current?: number }): Promise<Result<Goal>> {
    return withTransaction(async (tx) => {
      try {
        const id = `g_${Math.random().toString(36).substring(2, 9)}`;
        const [newGoal] = await tx.insert(goals).values({
          id,
          userId: CURRENT_USER_ID,
          name: g.name,
          current: (g.current || 0) * 100,
          total: g.total * 100,
          color: g.color,
          tag: g.tag,
          date: g.date,
          emoji: g.emoji || '🎯',
        }).returning();
        return ok({ ...newGoal, current: newGoal.current / 100, total: newGoal.total / 100 } as Goal);
      } catch (error) {
        return err(databaseError("Error creando meta.", error));
      }
    });
  }

  async updateGoalCurrent(id: string, current: number): Promise<Result<Goal>> {
    return withTransaction(async (tx) => {
      try {
        const [updatedGoal] = await tx
          .update(goals)
          .set({ current: current * 100 })
          .where(and(eq(goals.id, id), eq(goals.userId, CURRENT_USER_ID)))
          .returning();
        if (!updatedGoal) return err(notFoundError("Meta no encontrada."));
        return ok({ ...updatedGoal, current: updatedGoal.current / 100, total: updatedGoal.total / 100 } as Goal);
      } catch (error) {
        return err(databaseError("Error actualizando meta.", error));
      }
    });
  }

  async getTransactions(limit?: number): Promise<Result<Transaction[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        let q = tx.select().from(transactions).orderBy(sql`${transactions.createdAt} DESC`);
        if (limit) q = q.limit(limit);
        const result = await q;
        const formatted = result.map((t: any) => ({
          ...t,
          amount: t.amount / 100,
          date: t.createdAt.toLocaleDateString('es-ES'),
        }));
        return ok(formatted as unknown as Transaction[]);
      } catch (error) {
        return err(databaseError("Error cargando transacciones.", error));
      }
    }, { mode: "read" });
  }

  async createTransaction(t: Omit<Transaction, 'id' | 'date' | 'accountSub' | 'categoryIcon' | 'categoryIconBg' | 'categoryIconColor' | 'logoBg'>): Promise<Result<Transaction>> {
    return withTransaction(async (tx) => {
      try {
        const id = `t_${Math.random().toString(36).substring(2, 9)}`;
        const amountCents = t.amount * 100;
        
        const [newTx] = await tx.insert(transactions).values({
          id,
          userId: CURRENT_USER_ID,
          description: t.description,
          subDescription: t.subDescription || 'Transacción registrada',
          category: t.category,
          categoryIcon: '💸',
          categoryIconBg: '#f3e8ff',
          categoryIconColor: '#8b5cf6',
          type: t.type,
          typeLabel: t.type === 'income' ? 'Ingreso' : 'Egreso',
          amount: amountCents,
          paymentMethod: t.paymentMethod,
          logoBg: '#f3e8ff',
        }).returning();

        if (t.type === 'expense') {
          await tx
            .update(budgets)
            .set({ used: sql`${budgets.used} + ${amountCents}` })
            .where(and(eq(budgets.label, t.category), eq(budgets.userId, CURRENT_USER_ID)));
        }

        return ok({
          ...newTx,
          amount: newTx.amount / 100,
          date: newTx.createdAt.toLocaleDateString('es-ES'),
          accountSub: '•••• 1234',
        } as unknown as Transaction);
      } catch (error) {
        return err(databaseError("Error en transacción de guardado.", error));
      }
    });
  }

  async getMetrics(): Promise<Result<ExtendedMetrics>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        // Query independent data in parallel (async-parallel best practice)
        const [dbTxns, dbAccounts] = await Promise.all([
          tx.select().from(transactions).where(eq(transactions.userId, CURRENT_USER_ID)),
          tx.select().from(accounts).where(eq(accounts.userId, CURRENT_USER_ID))
        ]);

        const totalBalanceCents = dbAccounts.reduce((sum: number, acc: any) => sum + acc.balance, 0);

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
        const filteredTxns = dbTxns.filter((t: any) => new Date(t.createdAt) >= startOfPeriod);

        const monthData = new Map<string, { ingresos: number; gastos: number }>();
        for (const m of monthsList) {
          monthData.set(m.key, { ingresos: 0, gastos: 0 });
        }

        for (const txn of filteredTxns) {
          const date = new Date(txn.createdAt);
          const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          if (monthData.has(key)) {
            const data = monthData.get(key)!;
            if (txn.type === 'income') {
              data.ingresos += txn.amount;
            } else if (txn.type === 'expense') {
              data.gastos += txn.amount;
            }
          }
        }

        // Build trends (converting from cents to standard value)
        const ingresosTrend: number[] = [];
        const gastosTrend: number[] = [];
        const ahorroTrend: number[] = [];

        for (const m of monthsList) {
          const data = monthData.get(m.key) || { ingresos: 0, gastos: 0 };
          ingresosTrend.push(Number((data.ingresos / 100).toFixed(2)));
          gastosTrend.push(Number((data.gastos / 100).toFixed(2)));
          ahorroTrend.push(Number(((data.ingresos - data.gastos) / 100).toFixed(2)));
        }

        const saldoTrend: number[] = new Array(12);
        let runningBalanceCents = totalBalanceCents;
        saldoTrend[11] = Number((runningBalanceCents / 100).toFixed(2));

        for (let i = 10; i >= 0; i--) {
          const nextMonthKey = monthsList[i + 1].key;
          const nextMonthData = monthData.get(nextMonthKey) || { ingresos: 0, gastos: 0 };
          const netFlowCents = nextMonthData.ingresos - nextMonthData.gastos;
          runningBalanceCents -= netFlowCents;
          saldoTrend[i] = Number((runningBalanceCents / 100).toFixed(2));
        }

        // Current month metrics
        const currentMonthKey = monthsList[11].key;
        const currentMonthData = monthData.get(currentMonthKey) || { ingresos: 0, gastos: 0 };
        const totalIngresos = currentMonthData.ingresos / 100;
        const totalGastos = currentMonthData.gastos / 100;
        const ahorro = totalIngresos - totalGastos;
        const saldoTotal = totalBalanceCents / 100;

        const extended: ExtendedMetrics = {
          saldoTotal,
          ingresos: totalIngresos,
          gastos: totalGastos,
          ahorro,
          saldoTrend,
          ingresosTrend,
          gastosTrend,
          ahorroTrend,
          invoicedTrend: [120, 150],
          transactionCount: dbTxns.length,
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
            valorTotal: { value: 25000, trend: 4.8 },
            gananciaPerdida: { value: 1200, trend: 4.8 },
            rendimientoAnual: { value: 12.5, trendAmount: 1200 },
            ingresosDividendos: { value: 350, period: "Mensual" },
            asignacionActivos: { value: 4, subtext: "Clases" }
          }
        };

        return ok(extended);
      } catch (error) {
        return err(databaseError("Error calculando métricas.", error));
      }
    }, { mode: "read" });
  }

  async getWidgets(): Promise<Result<DashboardWidget[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const result = await tx.select().from(widgets).orderBy(widgets.order);
        return ok(result as DashboardWidget[]);
      } catch (error) {
        return err(databaseError("Error cargando widgets relacionales.", error));
      }
    }, { mode: "read" });
  }

  async saveWidgets(widgetList: DashboardWidget[]): Promise<Result<DashboardWidget[]>> {
    return withTransaction(async (tx) => {
      try {
        // En Drizzle/SQL: Borrar antiguos y guardar el nuevo array
        await tx.delete(widgets).where(eq(widgets.userId, CURRENT_USER_ID));
        for (const w of widgetList) {
          await tx.insert(widgets).values({
            id: w.id,
            userId: CURRENT_USER_ID,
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
        return ok(widgetList);
      } catch (error) {
        return err(databaseError("Error actualizando widgets relacionales.", error));
      }
    });
  }

  async getProfile(): Promise<Result<ProfileData>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const [profile] = await tx.select().from(users).where(eq(users.id, CURRENT_USER_ID));
        if (!profile) return err(notFoundError("Perfil no encontrado."));
        return ok(profile as unknown as ProfileData);
      } catch (error) {
        return err(databaseError("Error cargando perfil SQL.", error));
      }
    }, { mode: "read" });
  }

  async updateProfile(profile: Partial<ProfileData>): Promise<Result<ProfileData>> {
    return withTransaction(async (tx) => {
      try {
        const [updated] = await tx
          .update(users)
          .set({
            ...profile,
            updatedAt: new Date(),
          } as any)
          .where(eq(users.id, CURRENT_USER_ID))
          .returning();
        return ok(updated as unknown as ProfileData);
      } catch (error) {
        return err(databaseError("Error actualizando perfil relacional.", error));
      }
    });
  }

  async getBillingData(): Promise<Result<{ metrics: any; invoices: any[]; invoicedTrend: number[] }>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        // Obtener facturas relacionales
        const invoiceList = await tx.select().from(invoices);
        const collectedCents = invoiceList.filter((i: any) => i.status === 'Pagada').reduce((sum: number, i: any) => sum + i.amount, 0);
        const invoicedCents = invoiceList.reduce((sum: number, i: any) => sum + i.amount, 0);
        const pendingCents = invoicedCents - collectedCents;

        return ok({
          metrics: {
            invoiced: invoicedCents / 100,
            collected: collectedCents / 100,
            pending: pendingCents / 100,
            count: invoiceList.length,
          },
          invoices: invoiceList.map((i: any) => ({
            ...i,
            amount: i.amount / 100,
            date: i.date,
          })),
          invoicedTrend: [3000, 4500, invoicedCents / 100],
        });
      } catch (error) {
        return err(databaseError("Error cargando facturación SQL.", error));
      }
    }, { mode: "read" });
  }

  async createInvoice(inv: { client: string; due?: string; amount: number; status?: string }): Promise<Result<any>> {
    return withTransaction(async (tx) => {
      try {
        const id = `F-${Math.floor(1000 + Math.random() * 9000)}`;
        const amountCents = inv.amount * 100;
        const [newInv] = await tx.insert(invoices).values({
          id,
          userId: CURRENT_USER_ID,
          client: inv.client,
          date: new Date().toLocaleDateString('es-ES'),
          due: inv.due || new Date().toLocaleDateString('es-ES'),
          status: (inv.status || 'Enviada') as any,
          amount: amountCents,
        }).returning();

        return ok({ ...newInv, amount: newInv.amount / 100 });
      } catch (error) {
        return err(databaseError("Error insertando factura SQL.", error));
      }
    });
  }

  async getIntegrations(): Promise<Result<any[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const result = await tx.select().from(integrations);
        return ok(result);
      } catch (error) {
        return err(databaseError("Error cargando integraciones relacionales.", error));
      }
    }, { mode: "read" });
  }

  async toggleIntegration(id: string, connected: boolean): Promise<Result<any>> {
    return withTransaction(async (tx) => {
      try {
        const [updated] = await tx
          .update(integrations)
          .set({ connected, status: connected ? 'Conectado' : 'Desconectado' })
          .where(and(eq(integrations.id, id), eq(integrations.userId, CURRENT_USER_ID)))
          .returning();
        if (!updated) return err(notFoundError("Integración no encontrada."));
        return ok(updated);
      } catch (error) {
        return err(databaseError("Error actualizando integración relacional.", error));
      }
    });
  }

  async getInvestmentsData(): Promise<Result<{ items: any[]; allocation: any[]; portfolios: any[]; evolution: any[]; events: any[] }>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const items = await tx.select().from(investmentAssets);
        const portfolios = await tx.select().from(investmentPortfolios);
        
        // Asignación de activos calculada al vuelo
        const total = items.reduce((sum: number, i: any) => sum + i.currentValue, 0);
        const allocation = items.map((i: any) => ({
          name: i.name,
          value: i.currentValue / 100,
          color: i.logoBg,
          percentage: total > 0 ? Math.round((i.currentValue / total) * 100) : 0,
        }));

        const events = [
          { name: "Pago de dividendos", asset: "Apple Inc. (AAPL)", date: "15 jun", amount: 120, type: "plus" },
          { name: "Vencimiento de bono", asset: "Bonos del Tesoro USA 10Y", date: "30 jun", amount: 1028, type: "neut" }
        ];

        return ok({
          items: items.map((i: any) => ({
            ...i,
            currentValue: i.currentValue / 100,
            averageCost: i.averageCost / 100,
            averagePrice: i.averagePrice ? i.averagePrice / 100 : null,
            currentPrice: i.currentPrice ? i.currentPrice / 100 : null,
            gain: i.gain / 100,
          })),
          allocation,
          portfolios: portfolios.map((p: any) => ({
            ...p,
            value: p.value / 100,
          })),
          evolution: [
            { date: "Ene", value: 20000 },
            { date: "Feb", value: 22000 },
            { date: "Mar", value: 25000 },
          ],
          events: events
        });
      } catch (error) {
        return err(databaseError("Error cargando portafolios de inversión SQL.", error));
      }
    }, { mode: "read" });
  }

  async createInvestmentAsset(asset: { name: string; ticker: string; type: string; quantity: number; currentValue: number; averageCost: number; averagePrice: number; currentPrice: number; logoBg: string }): Promise<Result<any>> {
    return withTransaction(async (tx) => {
      try {
        const id = `inv_a_${Math.random().toString(36).substring(2, 9)}`;
        const currentValueCents = asset.currentValue * 100;
        const averageCostCents = asset.averageCost * 100;
        const gainCents = currentValueCents - averageCostCents;
        const performance = averageCostCents > 0 ? Number(((gainCents / averageCostCents) * 100).toFixed(2)) : 0;

        const [newAsset] = await tx.insert(investmentAssets).values({
          id,
          userId: CURRENT_USER_ID,
          name: asset.name,
          ticker: asset.ticker,
          type: asset.type,
          typeKey: asset.type.toLowerCase().includes('ac') ? 'shares' : 'crypto',
          quantity: asset.quantity,
          currentValue: currentValueCents,
          averageCost: averageCostCents,
          averagePrice: asset.averagePrice * 100,
          currentPrice: asset.currentPrice * 100,
          gain: gainCents,
          performance,
          logoBg: asset.logoBg,
        }).returning();

        return ok({
          ...newAsset,
          currentValue: newAsset.currentValue / 100,
          averageCost: newAsset.averageCost / 100,
          gain: newAsset.gain / 100,
        });
      } catch (error) {
        return err(databaseError("Error insertando inversión relacional.", error));
      }
    });
  }

  async getPlansAndFaqs(lang: string): Promise<Result<{ plans: any[]; faqs: any[] }>> {
    return ok({
      plans: [
        { id: "free", name: "Básico", price: 0, features: ["Control de ingresos", "Gráficos básicos"] },
        { id: "pro", name: "Pro", price: 9.99, features: ["Control multiusuario", "Análisis avanzado de inversiones", "Alertas automáticas"] }
      ],
      faqs: [
        { q: "¿Cómo cambio de plan?", a: "Puedes hacerlo desde la pantalla de facturación de forma instantánea." }
      ]
    });
  }

  // ─── CARDS ────────────────────────────────────────────────────────
  async getCards(): Promise<Result<Card[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const result = await tx.select().from(cards).where(eq(cards.isActive, true));
        const formatted = result.map((c: any) => ({
          ...c,
          limit: c.limit / 100,
          currentBalance: c.currentBalance / 100,
          createdAt: c.createdAt.toISOString(),
          updatedAt: c.updatedAt.toISOString(),
        }));
        return ok(formatted as Card[]);
      } catch (error) {
        return err(databaseError("Error obteniendo tarjetas de Drizzle.", error));
      }
    }, { mode: "read" });
  }

  async createCard(c: Omit<Card, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<Result<Card>> {
    return withTransaction(async (tx) => {
      try {
        const id = `card_${Math.random().toString(36).substring(2, 9)}`;
        const [newCard] = await tx.insert(cards).values({
          id,
          userId: CURRENT_USER_ID,
          accountId: c.accountId,
          type: c.type,
          network: c.network,
          label: c.label || null,
          lastFour: c.lastFour || null,
          limit: c.limit * 100,
          currentBalance: c.currentBalance * 100,
          closingDay: c.closingDay || null,
          dueDay: c.dueDay || null,
          autoDebit: c.autoDebit,
        }).returning();

        return ok({
          ...newCard,
          limit: newCard.limit / 100,
          currentBalance: newCard.currentBalance / 100,
          createdAt: newCard.createdAt.toISOString(),
          updatedAt: newCard.updatedAt.toISOString(),
        } as Card);
      } catch (error) {
        return err(databaseError("Error creando tarjeta en Drizzle.", error));
      }
    });
  }

  async updateCard(id: string, c: Partial<Omit<Card, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Result<Card>> {
    return withTransaction(async (tx) => {
      try {
        const updates: any = { ...c };
        if (c.limit !== undefined) updates.limit = c.limit * 100;
        if (c.currentBalance !== undefined) updates.currentBalance = c.currentBalance * 100;
        updates.updatedAt = new Date();

        const [updated] = await tx.update(cards)
          .set(updates)
          .where(and(eq(cards.id, id), eq(cards.userId, CURRENT_USER_ID)))
          .returning();

        if (!updated) return err(notFoundError("Tarjeta no encontrada."));

        return ok({
          ...updated,
          limit: updated.limit / 100,
          currentBalance: updated.currentBalance / 100,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        } as Card);
      } catch (error) {
        return err(databaseError("Error actualizando tarjeta en Drizzle.", error));
      }
    });
  }

  async deleteCard(id: string): Promise<Result<void>> {
    return withTransaction(async (tx) => {
      try {
        await tx.update(cards)
          .set({ isActive: false, updatedAt: new Date() })
          .where(and(eq(cards.id, id), eq(cards.userId, CURRENT_USER_ID)));
        return ok(undefined);
      } catch (error) {
        return err(databaseError("Error eliminando tarjeta en Drizzle.", error));
      }
    });
  }

  // ─── CONTACTS ─────────────────────────────────────────────────────
  async getContacts(): Promise<Result<Contact[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const [dbContacts, dbMethods] = await Promise.all([
          tx.select().from(contacts).where(eq(contacts.userId, CURRENT_USER_ID)),
          tx.select().from(contactMethods).where(eq(contactMethods.isActive, true))
        ]);

        const methodsMap = new Map<string, any[]>();
        for (const m of dbMethods) {
          const arr = methodsMap.get(m.contactId) || [];
          arr.push({
            ...m,
            createdAt: m.createdAt.toISOString()
          });
          methodsMap.set(m.contactId, arr);
        }

        const formatted = dbContacts.map((c: any) => ({
          ...c,
          createdAt: c.createdAt.toISOString(),
          updatedAt: c.updatedAt.toISOString(),
          methods: methodsMap.get(c.id) || []
        }));

        return ok(formatted as Contact[]);
      } catch (error) {
        return err(databaseError("Error obteniendo contactos de Drizzle.", error));
      }
    }, { mode: "read" });
  }

  async createContact(c: { name: string; alias?: string; email?: string; initialMethodType?: string; initialMethodValue?: string }): Promise<Result<Contact>> {
    return withTransaction(async (tx) => {
      try {
        const id = `cnt_${Math.random().toString(36).substring(2, 9)}`;
        const now = new Date();
        const [newContact] = await tx.insert(contacts).values({
          id,
          userId: CURRENT_USER_ID,
          name: c.name,
          alias: c.alias || null,
          email: c.email || null,
        }).returning();

        const methods: ContactMethod[] = [];
        if (c.initialMethodType && c.initialMethodValue) {
          const methodId = `mth_${Math.random().toString(36).substring(2, 9)}`;
          const [newMethod] = await tx.insert(contactMethods).values({
            id: methodId,
            contactId: id,
            type: c.initialMethodType,
            value: c.initialMethodValue,
            isDefault: true,
          }).returning();
          
          methods.push({
            ...newMethod,
            createdAt: newMethod.createdAt.toISOString()
          } as ContactMethod);
        }

        return ok({
          ...newContact,
          methods,
          createdAt: newContact.createdAt.toISOString(),
          updatedAt: newContact.updatedAt.toISOString(),
        } as Contact);
      } catch (error) {
        return err(databaseError("Error creando contacto en Drizzle.", error));
      }
    });
  }

  async addContactMethod(m: { contactId: string; type: string; value: string; label?: string; isDefault?: boolean }): Promise<Result<ContactMethod>> {
    return withTransaction(async (tx) => {
      try {
        const id = `mth_${Math.random().toString(36).substring(2, 9)}`;
        const [newMethod] = await tx.insert(contactMethods).values({
          id,
          contactId: m.contactId,
          type: m.type,
          value: m.value,
          label: m.label || null,
          isDefault: m.isDefault || false,
        }).returning();

        return ok({
          ...newMethod,
          createdAt: newMethod.createdAt.toISOString()
        } as ContactMethod);
      } catch (error) {
        return err(databaseError("Error agregando método de contacto en Drizzle.", error));
      }
    });
  }

  async updateContact(id: string, c: { name: string; alias?: string; email?: string }): Promise<Result<Contact>> {
    return withTransaction(async (tx) => {
      try {
        const [updated] = await tx.update(contacts)
          .set({
            name: c.name,
            alias: c.alias || null,
            email: c.email || null,
            updatedAt: new Date()
          })
          .where(and(eq(contacts.id, id), eq(contacts.userId, CURRENT_USER_ID)))
          .returning();

        if (!updated) return err(notFoundError("Contacto no encontrado."));

        return ok({
          ...updated,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        } as Contact);
      } catch (error) {
        return err(databaseError("Error actualizando contacto en Drizzle.", error));
      }
    });
  }

  async deleteContact(id: string): Promise<Result<void>> {
    return withTransaction(async (tx) => {
      try {
        await tx.delete(contacts).where(and(eq(contacts.id, id), eq(contacts.userId, CURRENT_USER_ID)));
        return ok(undefined);
      } catch (error) {
        return err(databaseError("Error eliminando contacto en Drizzle.", error));
      }
    });
  }

  // ─── DEBTS ────────────────────────────────────────────────────────
  async getDebts(): Promise<Result<Debt[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const result = await tx.select().from(debts).where(eq(debts.isActive, true));
        const formatted = result.map((d: any) => ({
          ...d,
          originalAmount: d.originalAmount / 100,
          currentBalance: d.currentBalance / 100,
          installmentAmount: d.installmentAmount ? d.installmentAmount / 100 : null,
          startDate: d.startDate ? d.startDate.toISOString() : null,
          endDate: d.endDate ? d.endDate.toISOString() : null,
          nextDueDate: d.nextDueDate ? d.nextDueDate.toISOString() : null,
          createdAt: d.createdAt.toISOString(),
          updatedAt: d.updatedAt.toISOString(),
        }));
        return ok(formatted as Debt[]);
      } catch (error) {
        return err(databaseError("Error obteniendo deudas de Drizzle.", error));
      }
    }, { mode: "read" });
  }

  async createDebt(d: Omit<Debt, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<Result<Debt>> {
    return withTransaction(async (tx) => {
      try {
        const id = `debt_${Math.random().toString(36).substring(2, 9)}`;
        const [newDebt] = await tx.insert(debts).values({
          id,
          userId: CURRENT_USER_ID,
          institution: d.institution || null,
          name: d.name,
          type: d.type,
          originalAmount: d.originalAmount * 100,
          currentBalance: d.currentBalance * 100,
          currency: d.currency,
          interestRate: d.interestRate || null,
          installments: d.installments || null,
          installmentsPaid: d.installmentsPaid,
          installmentAmount: d.installmentAmount ? d.installmentAmount * 100 : null,
          startDate: d.startDate ? new Date(d.startDate) : null,
          endDate: d.endDate ? new Date(d.endDate) : null,
          nextDueDate: d.nextDueDate ? new Date(d.nextDueDate) : null,
          dueDay: d.dueDay || null,
          autoDebit: d.autoDebit,
          notes: d.notes || null,
        }).returning();

        return ok({
          ...newDebt,
          originalAmount: newDebt.originalAmount / 100,
          currentBalance: newDebt.currentBalance / 100,
          installmentAmount: newDebt.installmentAmount ? newDebt.installmentAmount / 100 : null,
          startDate: newDebt.startDate ? newDebt.startDate.toISOString() : null,
          endDate: newDebt.endDate ? newDebt.endDate.toISOString() : null,
          nextDueDate: newDebt.nextDueDate ? newDebt.nextDueDate.toISOString() : null,
          createdAt: newDebt.createdAt.toISOString(),
          updatedAt: newDebt.updatedAt.toISOString(),
        } as Debt);
      } catch (error) {
        return err(databaseError("Error creando deuda en Drizzle.", error));
      }
    });
  }

  async updateDebt(id: string, d: Partial<Omit<Debt, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Result<Debt>> {
    return withTransaction(async (tx) => {
      try {
        const updates: any = { ...d };
        if (d.originalAmount !== undefined) updates.originalAmount = d.originalAmount * 100;
        if (d.currentBalance !== undefined) updates.currentBalance = d.currentBalance * 100;
        if (d.installmentAmount !== undefined) updates.installmentAmount = d.installmentAmount * 100;
        if (d.startDate !== undefined) updates.startDate = d.startDate ? new Date(d.startDate) : null;
        if (d.endDate !== undefined) updates.endDate = d.endDate ? new Date(d.endDate) : null;
        if (d.nextDueDate !== undefined) updates.nextDueDate = d.nextDueDate ? new Date(d.nextDueDate) : null;
        updates.updatedAt = new Date();

        const [updated] = await tx.update(debts)
          .set(updates)
          .where(and(eq(debts.id, id), eq(debts.userId, CURRENT_USER_ID)))
          .returning();

        if (!updated) return err(notFoundError("Deuda no encontrada."));

        return ok({
          ...updated,
          originalAmount: updated.originalAmount / 100,
          currentBalance: updated.currentBalance / 100,
          installmentAmount: updated.installmentAmount ? updated.installmentAmount / 100 : null,
          startDate: updated.startDate ? updated.startDate.toISOString() : null,
          endDate: updated.endDate ? updated.endDate.toISOString() : null,
          nextDueDate: updated.nextDueDate ? updated.nextDueDate.toISOString() : null,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        } as Debt);
      } catch (error) {
        return err(databaseError("Error actualizando deudas en Drizzle.", error));
      }
    });
  }

  async deleteDebt(id: string): Promise<Result<void>> {
    return withTransaction(async (tx) => {
      try {
        await tx.update(debts)
          .set({ isActive: false, updatedAt: new Date() })
          .where(and(eq(debts.id, id), eq(debts.userId, CURRENT_USER_ID)));
        return ok(undefined);
      } catch (error) {
        return err(databaseError("Error eliminando deudas en Drizzle.", error));
      }
    });
  }

  // ─── WEALTH ───────────────────────────────────────────────────────
  async getWealthAssets(): Promise<Result<WealthAsset[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const [dbAssets, dbExpenses, dbIncome] = await Promise.all([
          tx.select().from(wealthAssets).where(eq(wealthAssets.isActive, true)),
          tx.select().from(wealthAssetExpenses).where(eq(wealthAssetExpenses.isActive, true)),
          tx.select().from(wealthAssetIncome).where(eq(wealthAssetIncome.isActive, true))
        ]);

        const expensesMap = new Map<string, any[]>();
        for (const e of dbExpenses) {
          const arr = expensesMap.get(e.assetId) || [];
          arr.push({
            ...e,
            amount: e.amount / 100,
            nextDueDate: e.nextDueDate ? e.nextDueDate.toISOString() : null,
            createdAt: e.createdAt.toISOString(),
          });
          expensesMap.set(e.assetId, arr);
        }

        const incomeMap = new Map<string, any[]>();
        for (const inc of dbIncome) {
          const arr = incomeMap.get(inc.assetId) || [];
          arr.push({
            ...inc,
            amount: inc.amount / 100,
            contractStart: inc.contractStart ? inc.contractStart.toISOString() : null,
            contractEnd: inc.contractEnd ? inc.contractEnd.toISOString() : null,
            createdAt: inc.createdAt.toISOString(),
          });
          incomeMap.set(inc.assetId, arr);
        }

        const formatted = dbAssets.map((a: any) => ({
          ...a,
          purchasePrice: a.purchasePrice / 100,
          currentValue: a.currentValue / 100,
          acquiredAt: a.acquiredAt ? a.acquiredAt.toISOString() : null,
          createdAt: a.createdAt.toISOString(),
          updatedAt: a.updatedAt.toISOString(),
          expenses: expensesMap.get(a.id) || [],
          income: incomeMap.get(a.id) || []
        }));

        return ok(formatted as WealthAsset[]);
      } catch (error) {
        return err(databaseError("Error obteniendo patrimonio físico de Drizzle.", error));
      }
    }, { mode: "read" });
  }

  async createWealthAsset(a: Omit<WealthAsset, 'id' | 'createdAt' | 'updatedAt' | 'isActive' | 'expenses' | 'income'>): Promise<Result<WealthAsset>> {
    return withTransaction(async (tx) => {
      try {
        const id = `asset_${Math.random().toString(36).substring(2, 9)}`;
        const [newAsset] = await tx.insert(wealthAssets).values({
          id,
          userId: CURRENT_USER_ID,
          name: a.name,
          type: a.type,
          purchasePrice: a.purchasePrice * 100,
          currentValue: a.currentValue * 100,
          currency: a.currency,
          description: a.description || null,
          acquiredAt: a.acquiredAt ? new Date(a.acquiredAt) : null,
          address: a.address || null,
          squareMeters: a.squareMeters || null,
          brand: a.brand || null,
          model: a.model || null,
          year: a.year || null,
          licensePlate: a.licensePlate || null,
        }).returning();

        return ok({
          ...newAsset,
          purchasePrice: newAsset.purchasePrice / 100,
          currentValue: newAsset.currentValue / 100,
          acquiredAt: newAsset.acquiredAt ? newAsset.acquiredAt.toISOString() : null,
          createdAt: newAsset.createdAt.toISOString(),
          updatedAt: newAsset.updatedAt.toISOString(),
          expenses: [],
          income: []
        } as WealthAsset);
      } catch (error) {
        return err(databaseError("Error creando bien físico en Drizzle.", error));
      }
    });
  }

  async updateWealthAsset(id: string, a: Partial<Omit<WealthAsset, 'id' | 'createdAt' | 'updatedAt' | 'expenses' | 'income'>>): Promise<Result<WealthAsset>> {
    return withTransaction(async (tx) => {
      try {
        const updates: any = { ...a };
        if (a.purchasePrice !== undefined) updates.purchasePrice = a.purchasePrice * 100;
        if (a.currentValue !== undefined) updates.currentValue = a.currentValue * 100;
        if (a.acquiredAt !== undefined) updates.acquiredAt = a.acquiredAt ? new Date(a.acquiredAt) : null;
        updates.updatedAt = new Date();

        const [updated] = await tx.update(wealthAssets)
          .set(updates)
          .where(and(eq(wealthAssets.id, id), eq(wealthAssets.userId, CURRENT_USER_ID)))
          .returning();

        if (!updated) return err(notFoundError("Activo físico no encontrado."));

        return ok({
          ...updated,
          purchasePrice: updated.purchasePrice / 100,
          currentValue: updated.currentValue / 100,
          acquiredAt: updated.acquiredAt ? updated.acquiredAt.toISOString() : null,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        } as WealthAsset);
      } catch (error) {
        return err(databaseError("Error actualizando activo físico en Drizzle.", error));
      }
    });
  }

  async deleteWealthAsset(id: string): Promise<Result<void>> {
    return withTransaction(async (tx) => {
      try {
        await tx.update(wealthAssets)
          .set({ isActive: false, updatedAt: new Date() })
          .where(and(eq(wealthAssets.id, id), eq(wealthAssets.userId, CURRENT_USER_ID)));
        return ok(undefined);
      } catch (error) {
        return err(databaseError("Error eliminando activo físico en Drizzle.", error));
      }
    });
  }

  async createWealthAssetExpense(exp: Omit<WealthAssetExpense, 'id' | 'createdAt' | 'isActive'>): Promise<Result<WealthAssetExpense>> {
    return withTransaction(async (tx) => {
      try {
        const id = `exp_${Math.random().toString(36).substring(2, 9)}`;
        const [newExp] = await tx.insert(wealthAssetExpenses).values({
          id,
          assetId: exp.assetId,
          userId: CURRENT_USER_ID,
          name: exp.name,
          type: exp.type,
          amount: exp.amount * 100,
          currency: exp.currency,
          frequency: exp.frequency,
          nextDueDate: exp.nextDueDate ? new Date(exp.nextDueDate) : null,
        }).returning();

        return ok({
          ...newExp,
          amount: newExp.amount / 100,
          nextDueDate: newExp.nextDueDate ? newExp.nextDueDate.toISOString() : null,
          createdAt: newExp.createdAt.toISOString(),
        } as WealthAssetExpense);
      } catch (error) {
        return err(databaseError("Error creando gasto de patrimonio en Drizzle.", error));
      }
    });
  }

  async createWealthAssetIncome(inc: Omit<WealthAssetIncome, 'id' | 'createdAt' | 'isActive'>): Promise<Result<WealthAssetIncome>> {
    return withTransaction(async (tx) => {
      try {
        const id = `inc_${Math.random().toString(36).substring(2, 9)}`;
        const [newInc] = await tx.insert(wealthAssetIncome).values({
          id,
          assetId: inc.assetId,
          userId: CURRENT_USER_ID,
          type: inc.type,
          amount: inc.amount * 100,
          currency: inc.currency,
          frequency: inc.frequency,
          tenantName: inc.tenantName || null,
          contractStart: inc.contractStart ? new Date(inc.contractStart) : null,
          contractEnd: inc.contractEnd ? new Date(inc.contractEnd) : null,
        }).returning();

        return ok({
          ...newInc,
          amount: newInc.amount / 100,
          contractStart: newInc.contractStart ? newInc.contractStart.toISOString() : null,
          contractEnd: newInc.contractEnd ? newInc.contractEnd.toISOString() : null,
          createdAt: newInc.createdAt.toISOString(),
        } as WealthAssetIncome);
      } catch (error) {
        return err(databaseError("Error creando ingreso de patrimonio en Drizzle.", error));
      }
    });
  }

  // ─── SUBSCRIPTIONS ────────────────────────────────────────────────
  async getSubscriptions(): Promise<Result<Subscription[]>> {
    return withRLS(CURRENT_USER_ID, async (tx) => {
      try {
        const result = await tx.select().from(subscriptions).orderBy(subscriptions.createdAt);
        const formatted = (result as {
          id: string;
          userId: string;
          name: string;
          logoKey: string;
          price: string;
          billingCycle: 'monthly' | 'yearly';
          color: string;
          category: 'design' | 'productivity' | 'entertainment' | 'fitness' | 'security' | 'storage' | 'other';
          createdAt: Date;
          updatedAt: Date;
        }[]).map((s) => ({
          ...s,
          price: Number(s.price),
          createdAt: s.createdAt.toISOString(),
          updatedAt: s.updatedAt.toISOString(),
        }));
        return ok(formatted as Subscription[]);
      } catch (error) {
        return err(databaseError("Error obteniendo suscripciones de Drizzle.", error));
      }
    }, { mode: "read" });
  }

  async createSubscription(sub: Omit<Subscription, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Result<Subscription>> {
    return withTransaction(async (tx) => {
      try {
        const id = crypto.randomUUID();
        const [newSub] = await tx.insert(subscriptions).values({
          id,
          userId: CURRENT_USER_ID,
          name: sub.name,
          logoKey: sub.logoKey,
          price: String(sub.price),
          billingCycle: sub.billingCycle,
          color: sub.color,
          category: sub.category,
        }).returning();

        return ok({
          ...newSub,
          price: Number(newSub.price),
          createdAt: newSub.createdAt.toISOString(),
          updatedAt: newSub.updatedAt.toISOString(),
        } as Subscription);
      } catch (error) {
        return err(databaseError("Error creando suscripción en Drizzle.", error));
      }
    });
  }

  async updateSubscription(id: string, sub: Partial<Omit<Subscription, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<Result<Subscription>> {
    return withTransaction(async (tx) => {
      try {
        const updates: Record<string, unknown> = { ...sub };
        if (sub.price !== undefined) {
          updates.price = String(sub.price);
        }
        const [updated] = await tx.update(subscriptions)
          .set({ ...updates, updatedAt: new Date() })
          .where(and(eq(subscriptions.id, id), eq(subscriptions.userId, CURRENT_USER_ID)))
          .returning();

        if (!updated) {
          return err(notFoundError(`Suscripción con ID ${id} no encontrada para actualización.`));
        }

        return ok({
          ...updated,
          price: Number(updated.price),
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        } as Subscription);
      } catch (error) {
        return err(databaseError("Error actualizando suscripción en Drizzle.", error));
      }
    });
  }

  async deleteSubscription(id: string): Promise<Result<void>> {
    return withTransaction(async (tx) => {
      try {
        await tx.delete(subscriptions)
          .where(and(eq(subscriptions.id, id), eq(subscriptions.userId, CURRENT_USER_ID)));
        return ok(undefined);
      } catch (error) {
        return err(databaseError("Error eliminando suscripción en Drizzle.", error));
      }
    });
  }
}
