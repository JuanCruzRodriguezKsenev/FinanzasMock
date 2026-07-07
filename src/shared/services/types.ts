import { Account, Budget, Goal, Transaction, Metrics, DashboardWidget, ProfileData } from '@/shared/db/db';
import { Result } from '@/shared/lib/result';

export interface ExtendedMetrics extends Metrics {
  reports: {
    ingresosTotales: { value: number; trend: number };
    gastosTotales: { value: number; trend: number };
    ahorroNeto: { value: number; trend: number };
    tasaAhorro: { value: number; trend: number };
    flujoEfectivo: { value: number; trend: number };
  };
  investments: {
    valorTotal: { value: number; trend: number };
    gananciaPerdida: { value: number; trend: number };
    rendimientoAnual: { value: number; trendAmount: number };
    ingresosDividendos: { value: number; period: string };
    asignacionActivos: { value: number; subtext: string };
  };
}

// ─── CARDS ────────────────────────────────────────────────────────
export interface Card {
  id: string;
  accountId: string;
  type: 'debit' | 'credit';
  network: 'visa' | 'mastercard' | 'amex' | 'other';
  label?: string;
  lastFour?: string;
  limit: number;
  currentBalance: number;
  closingDay?: number;
  dueDay?: number;
  autoDebit: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── CONTACTS ─────────────────────────────────────────────────────
export interface Contact {
  id: string;
  name: string;
  alias?: string;
  email?: string;
  isActive: boolean;
  methods?: ContactMethod[];
  createdAt: string;
  updatedAt: string;
}

export interface ContactMethod {
  id: string;
  contactId: string;
  type: string;
  value: string;
  label?: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
}

// ─── DEBTS ────────────────────────────────────────────────────────
export interface Debt {
  id: string;
  name: string;
  institution?: string;
  type: 'personal_loan' | 'mortgage' | 'car_loan' | 'student_loan' | 'credit_line' | 'other';
  originalAmount: number;
  currentBalance: number;
  currency: string;
  interestRate?: number;
  installments?: number;
  installmentsPaid: number;
  installmentAmount?: number;
  startDate?: string;
  endDate?: string;
  nextDueDate?: string;
  dueDay?: number;
  autoDebit: boolean;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── WEALTH ───────────────────────────────────────────────────────
export interface WealthAsset {
  id: string;
  name: string;
  type: 'real_estate' | 'vehicle' | 'other';
  purchasePrice: number;
  currentValue: number;
  currency: string;
  description?: string;
  acquiredAt?: string;
  address?: string;
  squareMeters?: number;
  brand?: string;
  model?: string;
  year?: number;
  licensePlate?: string;
  isActive: boolean;
  expenses?: WealthAssetExpense[];
  income?: WealthAssetIncome[];
  createdAt: string;
  updatedAt: string;
}

export interface WealthAssetExpense {
  id: string;
  assetId: string;
  name: string;
  type: 'insurance' | 'tax' | 'maintenance' | 'service' | 'repair' | 'hoa' | 'other';
  amount: number;
  currency: string;
  frequency: 'monthly' | 'quarterly' | 'yearly' | 'one_time';
  nextDueDate?: string;
  isActive: boolean;
  createdAt: string;
}

export interface WealthAssetIncome {
  id: string;
  assetId: string;
  type: 'rent' | 'other';
  amount: number;
  currency: string;
  frequency: 'monthly' | 'quarterly' | 'yearly';
  tenantName?: string;
  contractStart?: string;
  contractEnd?: string;
  isActive: boolean;
  createdAt: string;
}

// ─── SUBSCRIPTIONS ────────────────────────────────────────────────
export interface Subscription {
  id: string;
  userId: string;
  name: string;
  logoKey: string;
  price: number;
  billingCycle: 'monthly' | 'yearly';
  color: string;
  category: 'design' | 'productivity' | 'entertainment' | 'fitness' | 'security' | 'storage' | 'other';
  createdAt: string;
  updatedAt: string;
}

export interface IDalService {
  getAccounts(): Promise<Result<Account[]>>;
  createAccount(account: Omit<Account, 'id' | 'updatedAt' | 'bankLogoBg' | 'bankLogoContent'>): Promise<Result<Account>>;
  
  getBudgets(): Promise<Result<Budget[]>>;
  createBudget(budget: Omit<Budget, 'id' | 'used'>): Promise<Result<Budget>>;
  
  getGoals(): Promise<Result<Goal[]>>;
  createGoal(goal: Omit<Goal, 'id' | 'current'> & { current?: number }): Promise<Result<Goal>>;
  updateGoalCurrent(id: string, current: number): Promise<Result<Goal>>;
  
  getTransactions(limit?: number): Promise<Result<Transaction[]>>;
  createTransaction(txn: Omit<Transaction, 'id' | 'date' | 'accountSub' | 'categoryIcon' | 'categoryIconBg' | 'categoryIconColor' | 'logoBg'>): Promise<Result<Transaction>>;
  
  getMetrics(): Promise<Result<ExtendedMetrics>>;

  // Dashboard Widgets
  getWidgets(): Promise<Result<DashboardWidget[]>>;
  saveWidgets(widgets: DashboardWidget[]): Promise<Result<DashboardWidget[]>>;

  // Perfil
  getProfile(): Promise<Result<ProfileData>>;
  updateProfile(profile: Partial<ProfileData>): Promise<Result<ProfileData>>;

  // Facturación (Billing)
  getBillingData(): Promise<Result<{ metrics: any; invoices: any[]; invoicedTrend: number[] }>>;
  createInvoice(invoice: { client: string; due?: string; amount: number; status?: string }): Promise<Result<any>>;

  // Integraciones
  getIntegrations(): Promise<Result<any[]>>;
  toggleIntegration(id: string, connected: boolean): Promise<Result<any>>;

  // Inversiones
  getInvestmentsData(): Promise<Result<{ items: any[]; allocation: any[]; portfolios: any[]; evolution: any[]; events: any[] }>>;
  createInvestmentAsset(asset: { name: string; ticker: string; type: string; quantity: number; currentValue: number; averageCost: number; averagePrice: number; currentPrice: number; logoBg: string }): Promise<Result<any>>;

  // Planes y FAQs (Solo Lectura)
  getPlansAndFaqs(lang: string): Promise<Result<{ plans: any[]; faqs: any[] }>>;

  // ─── CARDS ────────────────────────────────────────────────────────
  getCards(): Promise<Result<Card[]>>;
  createCard(card: Omit<Card, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<Result<Card>>;
  updateCard(id: string, card: Partial<Omit<Card, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Result<Card>>;
  deleteCard(id: string): Promise<Result<void>>;

  // ─── CONTACTS ─────────────────────────────────────────────────────
  getContacts(): Promise<Result<Contact[]>>;
  createContact(contact: { name: string; alias?: string; email?: string; initialMethodType?: string; initialMethodValue?: string }): Promise<Result<Contact>>;
  addContactMethod(method: { contactId: string; type: string; value: string; label?: string; isDefault?: boolean }): Promise<Result<ContactMethod>>;
  updateContact(id: string, contact: { name: string; alias?: string; email?: string }): Promise<Result<Contact>>;
  deleteContact(id: string): Promise<Result<void>>;

  // ─── DEBTS ────────────────────────────────────────────────────────
  getDebts(): Promise<Result<Debt[]>>;
  createDebt(debt: Omit<Debt, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<Result<Debt>>;
  updateDebt(id: string, debt: Partial<Omit<Debt, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Result<Debt>>;
  deleteDebt(id: string): Promise<Result<void>>;

  // ─── WEALTH ───────────────────────────────────────────────────────
  getWealthAssets(): Promise<Result<WealthAsset[]>>;
  createWealthAsset(asset: Omit<WealthAsset, 'id' | 'createdAt' | 'updatedAt' | 'isActive' | 'expenses' | 'income'>): Promise<Result<WealthAsset>>;
  updateWealthAsset(id: string, asset: Partial<Omit<WealthAsset, 'id' | 'createdAt' | 'updatedAt' | 'expenses' | 'income'>>): Promise<Result<WealthAsset>>;
  deleteWealthAsset(id: string): Promise<Result<void>>;
  createWealthAssetExpense(expense: Omit<WealthAssetExpense, 'id' | 'createdAt' | 'isActive'>): Promise<Result<WealthAssetExpense>>;
  createWealthAssetIncome(income: Omit<WealthAssetIncome, 'id' | 'createdAt' | 'isActive'>): Promise<Result<WealthAssetIncome>>;

  // ─── SUBSCRIPTIONS ────────────────────────────────────────────────
  getSubscriptions(): Promise<Result<Subscription[]>>;
  createSubscription(subscription: Omit<Subscription, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Result<Subscription>>;
  updateSubscription(id: string, subscription: Partial<Omit<Subscription, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<Result<Subscription>>;
  deleteSubscription(id: string): Promise<Result<void>>;
}

