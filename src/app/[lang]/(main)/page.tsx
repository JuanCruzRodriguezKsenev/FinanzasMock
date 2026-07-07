import React from 'react';
import { Header } from '@/shared/ui/layout/Header/Header';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { MetricsSection } from '@/shared/ui/layout/MetricsSection/MetricsSection';
import { Sparkline } from '@/shared/ui/display/Sparkline/Sparkline';
import { formatCurrency } from '@/shared/utils/format';
import { InteractiveDashboard } from '@/features/dashboard/components/customizable/InteractiveDashboard';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import styles from '@/features/dashboard/components/Dashboard.module.css';
import { dal } from '@/shared/services/dal';
import { calculateCashflow } from '@/shared/utils/cashflow';
import { SWRProvider } from '@/shared/providers/SWRProvider';

interface Metrics {
    saldoTotal: number;
    ingresos: number;
    gastos: number;
    ahorro: number;
    saldoTrend: number[];
    ingresosTrend: number[];
    gastosTrend: number[];
    ahorroTrend: number[];
}

interface DashboardPageProps {
    params: Promise<{ lang: string }>;
}

function calculateTrend(data: number[], isInverted = false) {
    if (!data || data.length < 2) {
        return { isGood: true, pct: '0.0', isRising: false };
    }
    const prev = data[data.length - 2];
    const last = data[data.length - 1];
    const isRising = last > prev;
    const isGood = isInverted ? !isRising : isRising;
    const pct = prev !== 0 ? ((Math.abs(last - prev) / prev) * 100).toFixed(1) : '0.0';
    return { isGood, pct, isRising };
}

export default async function DashboardPage({ params }: DashboardPageProps) {
    const { lang } = await params;

    // Load all data in parallel on the server
    const [
        metricsRes,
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
        dal.getMetrics(),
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

    const metricsData = metricsRes.isOk ? metricsRes.value as unknown as Metrics : null;
    const profile = profileRes.isOk ? profileRes.value : null;

    const firstName = profile?.name ? profile.name.split(' ')[0] : 'Alejandro';
    const greeting = lang === 'en' ? `Hello, ${firstName}! 👋` : `¡Hola, ${firstName}! 👋`;
    const subtitle = lang === 'en' ? 'Here is the summary of your finances' : 'Aquí tienes el resumen de tus finanzas';

    const cards = metricsData ? [
        {
            title: lang === 'en' ? "Total balance" : "Saldo total",
            value: formatCurrency(metricsData.saldoTotal),
            trendLabel: lang === 'en' ? "vs. last month" : "vs. mes anterior",
            isInverted: false,
            iconBg: "var(--color-primary-light)",
            iconColor: "var(--color-primary)",
            icon: <Icon name="dollar" size={16} />,
            sparklineData: metricsData.saldoTrend,
        },
        {
            title: lang === 'en' ? "Income" : "Ingresos",
            value: formatCurrency(metricsData.ingresos),
            trendLabel: lang === 'en' ? "vs. last month" : "vs. mes anterior",
            isInverted: false,
            iconBg: "var(--color-success-light)",
            iconColor: "var(--color-success)",
            icon: <Icon name="download" size={16} />,
            sparklineData: metricsData.ingresosTrend,
        },
        {
            title: lang === 'en' ? "Expenses" : "Gastos",
            value: formatCurrency(metricsData.gastos),
            trendLabel: lang === 'en' ? "vs. last month" : "vs. mes anterior",
            isInverted: true,
            iconBg: "var(--color-danger-light)",
            iconColor: "var(--color-danger)",
            icon: <Icon name="upload" size={16} />,
            sparklineData: metricsData.gastosTrend,
        },
        {
            title: lang === 'en' ? "Monthly savings" : "Ahorro del mes",
            value: formatCurrency(metricsData.ahorro),
            trendLabel: lang === 'en' ? "vs. last month" : "vs. mes anterior",
            isInverted: false,
            iconBg: "var(--color-purple-light)",
            iconColor: "var(--color-purple)",
            icon: <Icon name="shield" size={16} />,
            sparklineData: metricsData.ahorroTrend,
        },
    ] : [];

    const heroTrendInfo = metricsData ? calculateTrend(metricsData.saldoTrend) : { isGood: true, pct: '0.0', isRising: false };

    const heroProp = metricsData ? {
        label: lang === 'en' ? "Total balance" : "Saldo total",
        value: formatCurrency(metricsData.saldoTotal),
        trend: {
            value: `${heroTrendInfo.pct}%`,
            isPositive: heroTrendInfo.isGood,
            isRising: heroTrendInfo.isRising,
            label: lang === 'en' ? "vs. last month" : "vs. mes anterior"
        },
        sparklineData: metricsData.saldoTrend,
        lang: lang,
        icon: <Icon name="dollar" size={16} />
    } : undefined;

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
        <div className={styles.container}>
            <Header
                greeting={greeting}
                subtitle={subtitle}
            />

            <MetricsSection
                hero={heroProp}
                isLoading={false}
                skeletonCount={3}
                allowVisibilityToggle={true}
            >
                {cards.filter(m => m.title !== 'Saldo total' && m.title !== 'Total balance').map((m) => {
                    const trendInfo = calculateTrend(m.sparklineData, m.isInverted);
                    const sparklineColor = trendInfo.isGood ? 'var(--color-success)' : 'var(--color-danger)';

                    return (
                        <MetricCard
                            key={m.title}
                            title={m.title}
                            value={m.value}
                            icon={m.icon}
                            iconBg={m.iconBg}
                            iconColor={m.iconColor}
                            trend={{
                                value: `${trendInfo.pct}%`,
                                isPositive: trendInfo.isGood,
                                isRising: trendInfo.isRising,
                                label: m.trendLabel
                            }}
                            sparkline={<Sparkline data={m.sparklineData} color={sparklineColor} lang={lang} isInverted={m.isInverted} />}
                        />
                    );
                })}
            </MetricsSection>

            <SWRProvider fallback={fallback}>
                <InteractiveDashboard />
            </SWRProvider>
        </div>
    );
}

