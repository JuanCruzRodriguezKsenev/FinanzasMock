import { cache } from 'react';
import { IDalService } from './types';
import { MockDalService } from './mockDal.service';
import { DrizzleDalService } from './drizzleDal.service';

const useDrizzle = !!process.env.DATABASE_URL && process.env.USE_DRIZZLE !== 'false';
const rawDal: IDalService = useDrizzle ? new DrizzleDalService() : new MockDalService();

// Vercel Best Practice Compliance (server-cache-react): Envolver lecturas en cache()
export const dal: IDalService = {
  getAccounts: cache(() => rawDal.getAccounts()),
  createAccount: (account) => rawDal.createAccount(account),
  getBudgets: cache(() => rawDal.getBudgets()),
  createBudget: (budget) => rawDal.createBudget(budget),
  getGoals: cache(() => rawDal.getGoals()),
  createGoal: (goal) => rawDal.createGoal(goal),
  updateGoalCurrent: (id, current) => rawDal.updateGoalCurrent(id, current),
  getTransactions: cache((limit?: number) => rawDal.getTransactions(limit)),
  createTransaction: (txn) => rawDal.createTransaction(txn),
  getMetrics: cache(() => rawDal.getMetrics()),
  getWidgets: cache(() => rawDal.getWidgets()),
  saveWidgets: (widgets) => rawDal.saveWidgets(widgets),
  getProfile: cache(() => rawDal.getProfile()),
  updateProfile: (profile) => rawDal.updateProfile(profile),
  getBillingData: cache(() => rawDal.getBillingData()),
  createInvoice: (invoice) => rawDal.createInvoice(invoice),
  getIntegrations: cache(() => rawDal.getIntegrations()),
  toggleIntegration: (id, connected) => rawDal.toggleIntegration(id, connected),
  getInvestmentsData: cache(() => rawDal.getInvestmentsData()),
  createInvestmentAsset: (asset) => rawDal.createInvestmentAsset(asset),
  getPlansAndFaqs: cache((lang) => rawDal.getPlansAndFaqs(lang)),

  // ─── CARDS ────────────────────────────────────────────────────────
  getCards: cache(() => rawDal.getCards()),
  createCard: (card) => rawDal.createCard(card),
  updateCard: (id, card) => rawDal.updateCard(id, card),
  deleteCard: (id) => rawDal.deleteCard(id),

  // ─── CONTACTS ─────────────────────────────────────────────────────
  getContacts: cache(() => rawDal.getContacts()),
  createContact: (contact) => rawDal.createContact(contact),
  addContactMethod: (method) => rawDal.addContactMethod(method),
  updateContact: (id, contact) => rawDal.updateContact(id, contact),
  deleteContact: (id) => rawDal.deleteContact(id),

  // ─── DEBTS ────────────────────────────────────────────────────────
  getDebts: cache(() => rawDal.getDebts()),
  createDebt: (debt) => rawDal.createDebt(debt),
  updateDebt: (id, debt) => rawDal.updateDebt(id, debt),
  deleteDebt: (id) => rawDal.deleteDebt(id),

  // ─── WEALTH ───────────────────────────────────────────────────────
  getWealthAssets: cache(() => rawDal.getWealthAssets()),
  createWealthAsset: (asset) => rawDal.createWealthAsset(asset),
  updateWealthAsset: (id, asset) => rawDal.updateWealthAsset(id, asset),
  deleteWealthAsset: (id) => rawDal.deleteWealthAsset(id),
  createWealthAssetExpense: (expense) => rawDal.createWealthAssetExpense(expense),
  createWealthAssetIncome: (income) => rawDal.createWealthAssetIncome(income),

  // ─── SUBSCRIPTIONS ────────────────────────────────────────────────
  getSubscriptions: cache(() => rawDal.getSubscriptions()),
  createSubscription: (subscription) => rawDal.createSubscription(subscription),
  updateSubscription: (id, subscription) => rawDal.updateSubscription(id, subscription),
  deleteSubscription: (id) => rawDal.deleteSubscription(id)
};

export type { IDalService };
