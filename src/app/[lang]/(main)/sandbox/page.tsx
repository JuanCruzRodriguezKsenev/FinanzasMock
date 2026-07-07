import React from 'react';
import { Header } from '@/shared/ui/layout/Header/Header';
import { dal } from '@/shared/services/dal';
import { calculateCashflow } from '@/shared/utils/cashflow';
import { SandboxWrapper } from './SandboxWrapper';
import styles from './Sandbox.module.css';

interface SandboxPageProps {
    params: Promise<{ lang: string }>;
}

export default async function SandboxPage({ params }: SandboxPageProps) {
    const { lang } = await params;

    // Load data in parallel on the server
    const [
        profileRes,
        transactionsRes,
        accountsRes,
        budgetsRes,
        goalsRes,
        investmentsRes,
        billingRes,
        integrationsRes,
        widgetsRes
    ] = await Promise.all([
        dal.getProfile(),
        dal.getTransactions(),
        dal.getAccounts(),
        dal.getBudgets(),
        dal.getGoals(),
        dal.getInvestmentsData(),
        dal.getBillingData(),
        dal.getIntegrations(),
        dal.getWidgets()
    ]);

    const profile = profileRes.isOk ? profileRes.value : null;

    const fallback = {
        '/api/profile': profile,
        '/api/accounts': accountsRes.isOk ? accountsRes.value : [],
        '/api/budgets': budgetsRes.isOk ? budgetsRes.value : [],
        '/api/goals': goalsRes.isOk ? goalsRes.value : [],
        '/api/transactions': transactionsRes.isOk ? transactionsRes.value : [],
        '/api/transactions?limit=5': transactionsRes.isOk ? transactionsRes.value.slice(0, 5) : [],
        '/api/investments': investmentsRes.isOk ? investmentsRes.value : { items: [], evolution: [] },
        '/api/billing': billingRes.isOk ? billingRes.value : { invoices: [] },
        '/api/integrations': integrationsRes.isOk ? integrationsRes.value : [],
        '/api/dashboard/widgets': widgetsRes.isOk ? widgetsRes.value : [],
        '/api/cashflow': calculateCashflow(
            transactionsRes.isOk ? transactionsRes.value : [],
            accountsRes.isOk ? accountsRes.value : [],
            'Mensual'
        ),
        '/api/cashflow?period=Mensual': calculateCashflow(
            transactionsRes.isOk ? transactionsRes.value : [],
            accountsRes.isOk ? accountsRes.value : [],
            'Mensual'
        ),
        '/api/cashflow?period=Semanal': calculateCashflow(
            transactionsRes.isOk ? transactionsRes.value : [],
            accountsRes.isOk ? accountsRes.value : [],
            'Semanal'
        ),
        '/api/cashflow?period=Diario': calculateCashflow(
            transactionsRes.isOk ? transactionsRes.value : [],
            accountsRes.isOk ? accountsRes.value : [],
            'Diario'
        )
    };

    return (
        <div className={styles.sandboxContainer}>
            <Header 
                greeting={lang === 'en' ? "Sandbox Workspace" : "Espacio de pruebas (Sandbox)"}
                subtitle={lang === 'en' 
                    ? "Test and optimize SaaS widgets and subscription card responsiveness." 
                    : "Prueba y optimiza la responsividad de las tarjetas y widgets en tiempo real."
                }
            />

            <SandboxWrapper fallback={fallback} lang={lang} />
        </div>
    );
}
