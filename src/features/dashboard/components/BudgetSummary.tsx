"use client";

import React from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/Card/Card';
import { DonutChart } from '@/shared/ui/DonutChart/DonutChart';
import dashboardStyles from '../styles/Dashboard.module.css';
import styles from './BudgetSummary.module.css';

import { useState, useEffect } from 'react';

interface BudgetItem {
    id: string;
    label: string;
    used: number;
    limit: number;
    color: string;
}

export const BudgetSummary: React.FC = () => {
    const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/budgets')
            .then((res) => res.json())
            .then((data) => {
                setBudgetItems(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading budgets:", err);
                setLoading(false);
            });
    }, []);

    const totalUsed = budgetItems.reduce((sum, item) => sum + item.used, 0);
    const totalLimit = budgetItems.reduce((sum, item) => sum + item.limit, 0);
    const overallPct = totalLimit > 0 ? Math.round((totalUsed / totalLimit) * 100) : 0;

    const chartData = budgetItems.map((item) => ({
        color: item.color,
        label: item.label,
        pct: totalLimit > 0 ? (item.used / totalLimit) * 100 : 0,
    }));

    const formatCurrency = (val: number) => {
        return `$${val.toLocaleString('en-US')}`;
    };

    return (
        <Card>
            <div className={dashboardStyles.widgetHeader}>
                <h3 className={dashboardStyles.widgetTitle}>Presupuesto mayo</h3>
                <Link href="/es/presupuestos" className={dashboardStyles.widgetLink}>Ver detalles</Link>
            </div>
            {loading ? (
                <div style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)', fontSize: 'var(--fs-xs)' }}>
                    Cargando presupuestos...
                </div>
            ) : (
                <>
                    <div className={styles.donutLayout}>
                        <DonutChart
                            data={chartData}
                            centerValue={`${overallPct}%`}
                            centerLabel="Utilizado"
                            size={120}
                            cutoutSize={85}
                        />
                        <div className={styles.budgetRows}>
                            {budgetItems.map((item) => (
                                <div key={item.label} className={styles.budgetRow}>
                                    <div className={styles.budgetLabel}>
                                        <span className={styles.legendDotSm} style={{ background: item.color }} />
                                        {item.label}
                                    </div>
                                    <span className={styles.budgetAmounts}>
                                        {formatCurrency(item.used)} / {formatCurrency(item.limit)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className={styles.budgetTotalRow}>
                        <span className={styles.budgetTotalLabel}>Total</span>
                        <span className={styles.budgetTotalValue}>
                            {formatCurrency(totalUsed)} / {formatCurrency(totalLimit)}
                        </span>
                    </div>
                </>
            )}
        </Card>
    );
};
