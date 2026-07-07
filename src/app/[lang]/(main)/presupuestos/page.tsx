import React from 'react';
import { dal } from '@/shared/services/dal';
import { BudgetsClientWrapper } from '@/features/budgets/components/BudgetsClientWrapper';

export const dynamic = 'force-dynamic';

export default async function BudgetsPage({
    params
}: {
    params: Promise<{ lang: string }>;
}) {
    const { lang } = await params;

    const [budgetsRes, transactionsRes] = await Promise.all([
        dal.getBudgets(),
        dal.getTransactions(7)
    ]);

    const budgets = budgetsRes.isOk ? budgetsRes.value : [];
    const transactions = transactionsRes.isOk ? transactionsRes.value : [];

    return (
        <BudgetsClientWrapper
            initialBudgets={budgets}
            initialTransactions={transactions}
            lang={lang}
        />
    );
}

