"use server";

import { auth } from "@/auth";
import { dal } from "./dal";
import { revalidatePath } from "next/cache";
import { Result, err, internalError } from "@/shared/lib/result";
import { calculateCashflow } from "@/shared/utils/cashflow";

// Helper to check user session on the server
async function getUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id || null;
}

// ─── ACCOUNTS ─────────────────────────────────────────────────────
export async function createAccountAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createAccount(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── TRANSACTIONS ─────────────────────────────────────────────────
export async function createTransactionAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createTransaction(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── BUDGETS ──────────────────────────────────────────────────────
export async function createBudgetAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createBudget(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── GOALS ────────────────────────────────────────────────────────
export async function createGoalAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createGoal(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function updateGoalCurrentAction(id: string, current: number): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.updateGoalCurrent(id, current);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── PROFILE ──────────────────────────────────────────────────────
export async function updateProfileAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.updateProfile(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── INTEGRATIONS ─────────────────────────────────────────────────
export async function toggleIntegrationAction(id: string, connected: boolean): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.toggleIntegration(id, connected);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── BILLING / INVOICES ───────────────────────────────────────────
export async function createInvoiceAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createInvoice(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── INVESTMENTS ──────────────────────────────────────────────────
export async function createInvestmentAssetAction(body: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const name = body.name;
  const type = body.type;
  const value = body.value !== undefined ? body.value : body.currentValue;

  if (!name || value === undefined || !type) {
    return err(internalError("Faltan campos obligatorios"));
  }

  const numericValue = Number(value);

  // Generate ticker and logoBg
  let typeKey = 'efectivo';
  let logoBg = '#94a3b8';
  if (type === 'Acción') { typeKey = 'accion'; logoBg = '#1a1a1a'; }
  else if (type === 'ETF') { typeKey = 'etf'; logoBg = '#cc0000'; }
  else if (type === 'Bono') { typeKey = 'bono'; logoBg = '#3b82f6'; }
  else if (type === 'Fondo mutuo') { typeKey = 'fondo'; logoBg = '#10b981'; }

  const ticker = body.ticker || name.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 5) || 'ASSET';
  const quantity = body.quantity !== undefined ? Number(body.quantity) : (typeKey === 'efectivo' ? 0 : 1);
  const averageCost = body.averageCost !== undefined ? Number(body.averageCost) : (numericValue * 0.9);
  const averagePrice = body.averagePrice !== undefined ? Number(body.averagePrice) : (typeKey === 'efectivo' ? 0 : numericValue * 0.9);
  const currentPrice = body.currentPrice !== undefined ? Number(body.currentPrice) : (typeKey === 'efectivo' ? 0 : numericValue);

  const res = await dal.createInvestmentAsset({
    name,
    ticker,
    type,
    quantity,
    currentValue: numericValue,
    averageCost,
    averagePrice,
    currentPrice,
    logoBg: body.logoBg || logoBg,
  });

  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── CARDS ────────────────────────────────────────────────────────
export async function createCardAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createCard(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function updateCardAction(id: string, input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.updateCard(id, input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function deleteCardAction(id: string): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.deleteCard(id);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── CONTACTS ─────────────────────────────────────────────────────
export async function createContactAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createContact(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function addContactMethodAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.addContactMethod(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function updateContactAction(id: string, input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.updateContact(id, input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function deleteContactAction(id: string): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.deleteContact(id);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── DEBTS ────────────────────────────────────────────────────────
export async function createDebtAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createDebt(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function updateDebtAction(id: string, input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.updateDebt(id, input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function deleteDebtAction(id: string): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.deleteDebt(id);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── WEALTH ───────────────────────────────────────────────────────
export async function createWealthAssetAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createWealthAsset(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function updateWealthAssetAction(id: string, input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.updateWealthAsset(id, input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function deleteWealthAssetAction(id: string): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.deleteWealthAsset(id);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function createWealthAssetExpenseAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createWealthAssetExpense(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function createWealthAssetIncomeAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createWealthAssetIncome(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

// ─── QUERY ACTIONS FOR SWR CLIENT HYDRATION ────────────────────────

export async function getProfileQuery() {
  const res = await dal.getProfile();
  return res.isOk ? res.value : null;
}

export async function getAccountsQuery() {
  const res = await dal.getAccounts();
  return res.isOk ? res.value : [];
}

export async function getBudgetsQuery() {
  const res = await dal.getBudgets();
  return res.isOk ? res.value : [];
}

export async function getGoalsQuery() {
  const res = await dal.getGoals();
  return res.isOk ? res.value : [];
}

export async function getTransactionsQuery(limit?: number) {
  const res = await dal.getTransactions(limit);
  return res.isOk ? res.value : [];
}

export async function getInvestmentsQuery() {
  const res = await dal.getInvestmentsData();
  return res.isOk ? res.value : { items: [], evolution: [] };
}

export async function getBillingQuery() {
  const res = await dal.getBillingData();
  return res.isOk ? res.value : { invoices: [] };
}

export async function getIntegrationsQuery() {
  const res = await dal.getIntegrations();
  return res.isOk ? res.value : [];
}

export async function getWidgetsQuery() {
  const res = await dal.getWidgets();
  return res.isOk ? res.value : [];
}

export async function saveWidgetsAction(widgets: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.saveWidgets(widgets);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}

export async function getCashflowQuery(period: string = 'Mensual') {
  const [txns, accounts] = await Promise.all([
    dal.getTransactions(),
    dal.getAccounts()
  ]);
  const transactions = txns.isOk ? txns.value : [];
  const accountsVal = accounts.isOk ? accounts.value : [];
  return calculateCashflow(transactions, accountsVal, period);
}

