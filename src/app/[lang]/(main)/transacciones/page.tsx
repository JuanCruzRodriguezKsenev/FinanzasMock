import React, { Suspense } from 'react';
import { dal } from '@/shared/services/dal';
import { TransactionsClientWrapper } from '@/features/transactions/components/TransactionsClientWrapper';

export const dynamic = 'force-dynamic';

export default async function TransactionsPage({
    params
}: {
    params: Promise<{ lang: string }>;
}) {
    const { lang } = await params;

    const [transactionsRes, accountsRes, metricsRes] = await Promise.all([
        dal.getTransactions(),
        dal.getAccounts(),
        dal.getMetrics()
    ]);

    const transactions = transactionsRes.isOk ? transactionsRes.value : [];
    const accounts = accountsRes.isOk ? accountsRes.value : [];
    const metricsData = metricsRes.isOk ? metricsRes.value : null;

    const globalMetrics = {
        ingresos: metricsData?.ingresos || 0,
        gastos: metricsData?.gastos || 0,
        ahorro: metricsData?.ahorro || 0,
        transactionCount: metricsData?.transactionCount || transactions.length
    };

    const netoTrend = metricsData?.ahorroTrend || [];
    const ingresosTrend = metricsData?.ingresosTrend || [];
    const gastosTrend = metricsData?.gastosTrend || [];

    return (
        <Suspense>
            <TransactionsClientWrapper
                initialTransactions={transactions}
                accounts={accounts}
                netoTrend={netoTrend}
                ingresosTrend={ingresosTrend}
                gastosTrend={gastosTrend}
                globalMetrics={globalMetrics}
                lang={lang}
            />
        </Suspense>
    );
}


