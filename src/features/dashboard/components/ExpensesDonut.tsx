"use client";

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/display/Card/Card';
import { DonutChart, DonutChartItem } from '@/shared/ui/display/DonutChart/DonutChart';
import { formatCurrency } from '@/shared/utils/format';
import { useTransactions } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';

const categoryColors: { [key: string]: string } = {
    'vivienda': 'var(--color-primary)',
    'alimentación': 'var(--color-success)',
    'transporte': 'var(--color-warning)',
    'entretenimiento': 'var(--color-purple)',
    'ahorro': 'var(--color-primary-hover)',
    'compras': 'var(--text-light)',
    'otros': 'var(--text-muted)'
};

import type { Transaction } from '@/shared/db/db';

export function ExpensesDonut() {
    const { data: txns = [], isLoading } = useTransactions();

    const { donutData, totalExpenses } = useMemo(() => {
        const expenses = txns.filter(t => t.type === 'expense');
        const total = expenses.reduce((sum, t) => sum + Math.abs(t.amount), 0);
        
        const groups: { [key: string]: { label: string; amount: number } } = {};
        
        expenses.forEach((t) => {
            const cat = t.category;
            if (!groups[cat]) {
                groups[cat] = {
                    label: cat,
                    amount: 0
                };
            }
            groups[cat].amount += Math.abs(t.amount);
        });
        
        const items = Object.values(groups).map((g) => ({
            color: categoryColors[g.label.toLowerCase()] || 'var(--text-muted)',
            label: g.label,
            pct: total > 0 ? Math.round((g.amount / total) * 100) : 0,
            val: formatCurrency(Math.round(g.amount), 0)
        }));
        
        // Sort items from highest percentage to lowest for aesthetic layout
        items.sort((a, b) => b.pct - a.pct);

        return {
            donutData: items,
            totalExpenses: total
        };
    }, [txns]);

    return (
        <Card>
            <div className={dashboardStyles.widgetHeader}>
                <h3 className={dashboardStyles.widgetTitle}>Distribución de gastos</h3>
                <Link href="/es/reportes" className={dashboardStyles.widgetLink}>Ver reporte</Link>
            </div>
            {isLoading ? (
                <div className={dashboardStyles.loadingContainer}>
                    Cargando distribución...
                </div>
            ) : (
                <DonutChart 
                    data={donutData} 
                    centerValue={formatCurrency(totalExpenses)} 
                    centerLabel="Total gastos" 
                    size={120}
                    cutoutSize={85}
                    showLegend 
                />
            )}
        </Card>
    );
}
