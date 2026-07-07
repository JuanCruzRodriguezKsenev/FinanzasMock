import React from 'react';
import { dal } from '@/shared/services/dal';
import { AccountsClientWrapper } from '@/features/accounts/components/AccountsClientWrapper';

export const dynamic = 'force-dynamic';

export default async function AccountsPage() {
    const [accountsRes, metricsRes] = await Promise.all([
        dal.getAccounts(),
        dal.getMetrics()
    ]);

    const accounts = accountsRes.isOk ? accountsRes.value : [];
    const metricsData = metricsRes.isOk ? metricsRes.value : null;
    const saldoTrend = metricsData?.saldoTrend || [100, 100];

    // Compute server-side metrics to pass as initial state
    const bankAccounts = accounts.filter(a => 'Cuenta bancaria' === a.type);
    const bankBalance = bankAccounts.reduce((sum, a) => sum + a.balance, 0);
    const bankCount = bankAccounts.length;

    const cardAccounts = accounts.filter(a => 'Tarjeta de crédito' === a.type);
    const cardBalance = cardAccounts.reduce((sum, a) => sum + a.balance, 0);
    const cardCount = cardAccounts.length;

    const investmentAccounts = accounts.filter(a => 'Inversión' === a.type);
    const investmentBalance = investmentAccounts.reduce((sum, a) => sum + a.balance, 0);
    const investmentCount = investmentAccounts.length;

    const otherAccounts = accounts.filter(
        a => 'Cuenta bancaria' !== a.type && 'Tarjeta de crédito' !== a.type && 'Inversión' !== a.type
    );
    const otherBalance = otherAccounts.reduce((sum, a) => sum + a.balance, 0);
    const otherCount = otherAccounts.length;

    const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

    const metrics = {
        totalBalance,
        bankBalance,
        bankCount,
        cardBalance,
        cardCount,
        investmentBalance,
        investmentCount,
        otherBalance,
        otherCount
    };

    return (
        <AccountsClientWrapper
            initialAccounts={accounts}
            saldoTrend={saldoTrend}
            metrics={metrics}
        />
    );
}

