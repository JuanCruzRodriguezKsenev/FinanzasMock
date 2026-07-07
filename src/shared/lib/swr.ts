import useSWR, { SWRConfiguration } from 'swr';
import type { Budget, Transaction, Goal, Account, DashboardWidget } from '@/shared/db/db';
import {
  getProfileQuery,
  getAccountsQuery,
  getBudgetsQuery,
  getGoalsQuery,
  getTransactionsQuery,
  getInvestmentsQuery,
  getBillingQuery,
  getIntegrationsQuery,
  getWidgetsQuery,
  getCashflowQuery
} from '@/shared/services/actions';

export interface Invoice {
    id: string;
    client: string;
    date: string;
    due: string;
    status: string;
    amount: number;
}

export interface BillingData {
    invoices: Invoice[];
}

export interface Integration {
    id: string;
    name: string;
    type: string;
    connected: boolean;
    lastSync: string | null;
    logoBg: string;
}

export interface InvestmentAsset {
    name: string;
    ticker: string;
    type: string;
    currentValue: number;
    performance: number | null;
    logoBg: string;
}

export interface EvolutionPoint {
    date: string;
    value: number;
}

export interface InvestmentsData {
    items: InvestmentAsset[];
    evolution: EvolutionPoint[];
}

export interface ProfilePlan {
    planName?: string;
    planBilling?: string;
    planNextCharge?: string;
}

const fetcher = async (key: string) => {
  if (key === '/api/profile') return getProfileQuery();
  if (key === '/api/accounts') return getAccountsQuery();
  if (key === '/api/budgets') return getBudgetsQuery();
  if (key === '/api/goals') return getGoalsQuery();
  if (key === '/api/investments') return getInvestmentsQuery();
  if (key === '/api/billing') return getBillingQuery();
  if (key === '/api/integrations') return getIntegrationsQuery();
  if (key === '/api/dashboard/widgets') return getWidgetsQuery();
  
  if (key.startsWith('/api/transactions')) {
    const url = new URL(key, 'http://localhost');
    const limit = url.searchParams.get('limit');
    return getTransactionsQuery(limit ? Number(limit) : undefined);
  }
  
  if (key.startsWith('/api/cashflow')) {
    const url = new URL(key, 'http://localhost');
    const period = url.searchParams.get('period') || 'Mensual';
    return getCashflowQuery(period);
  }
  
  return fetch(key).then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  });
};

const defaultConfig: SWRConfiguration = {
    revalidateOnFocus: false,
    dedupingInterval: 30000, // 30s dedup window
};


export interface CashflowPoint {
    name: string;
    month: string;
    ingresos: number;
    gastos: number;
    ahorro: number;
    key?: string;
    start?: string | Date;
    end?: string | Date;
}

export interface WaterfallItem {
    name: string;
    value: number;
    displayValue: string;
    type: string;
}

export interface CategorySpending {
    name: string;
    value: number;
    percentage: number;
    color: string;
}

export interface AccountMapped {
    name: string;
    bank: string;
    type: string;
    ingresos: number;
    gastos: number;
    neto: number;
    logoBg: string;
}

export interface TopGastoMapped {
    name: string;
    value: number;
    percentage: number;
    color: string;
    icon: string;
    bg: string;
}

export interface CashflowData {
    monthly: CashflowPoint[];
    points: CashflowPoint[];
    waterfall: WaterfallItem[];
    categories: CategorySpending[];
    accounts: AccountMapped[];
    topGastos: TopGastoMapped[];
}

// Hooks tipados para cada endpoint del dashboard
export function useCashflow(period?: string) {
    const key = period ? `/api/cashflow?period=${period}` : '/api/cashflow';
    return useSWR<CashflowData>(key, fetcher, defaultConfig);
}

export function useBudgets() {
    return useSWR<Budget[]>('/api/budgets', fetcher, defaultConfig);
}

export function useTransactions(limit?: number) {
    const key = limit ? `/api/transactions?limit=${limit}` : '/api/transactions';
    return useSWR<Transaction[]>(key, fetcher, defaultConfig);
}

export function useGoals() {
    return useSWR<Goal[]>('/api/goals', fetcher, defaultConfig);
}

export function useAccounts() {
    return useSWR<Account[]>('/api/accounts', fetcher, defaultConfig);
}

export function useInvestments() {
    return useSWR<InvestmentsData>('/api/investments', fetcher, defaultConfig);
}

export function useBilling() {
    return useSWR<BillingData>('/api/billing', fetcher, defaultConfig);
}

export function useIntegrations() {
    return useSWR<Integration[]>('/api/integrations', fetcher, defaultConfig);
}

export function useProfile() {
    return useSWR<ProfilePlan>('/api/profile', fetcher, defaultConfig);
}

export function useWidgets() {
    return useSWR<DashboardWidget[]>('/api/dashboard/widgets', fetcher, defaultConfig);
}
