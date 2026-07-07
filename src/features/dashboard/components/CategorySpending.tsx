"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/display/Card/Card';
import { ChartTooltip } from '@/shared/ui/display/ChartTooltip/ChartTooltip';
import { formatCurrency } from '@/shared/utils/format';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    Cell
} from 'recharts';
import { useTransactions } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './CategorySpending.module.css';

interface Transaction {
    id: string;
    description: string;
    category: string;
    categoryIconBg?: string;
    categoryIconColor?: string;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
}

interface CategorySpend {
    name: string;
    value: number;
    color: string;
}

export function CategorySpending() {
    const [mounted, setMounted] = useState(false);
    const { data: txns, isLoading } = useTransactions();

    useEffect(() => {
        setMounted(true);
    }, []);

    const spendingData = useMemo<CategorySpend[]>(() => {
        if (!Array.isArray(txns)) return [];
        // Group and sum expenses
        const groups: Record<string, { value: number; color: string }> = {};
        
        txns.forEach((t) => {
            if (t.type === 'expense') {
                const name = t.category;
                const amount = Math.abs(t.amount);
                const color = t.categoryIconColor || 'var(--color-primary)';
                
                if (!groups[name]) {
                    groups[name] = { value: 0, color };
                }
                groups[name].value += amount;
            }
        });

        // Convert to array and sort descending by value
        const sorted = Object.keys(groups).map((name) => ({
            name,
            value: Math.round(groups[name].value),
            color: groups[name].color
        })).sort((a, b) => b.value - a.value);

        return sorted.slice(0, 5); // Top 5 categories
    }, [txns]);

    return (
        <Card noPadding>
            <div className={`${dashboardStyles.widgetHeader} ${styles.widgetHeaderPadding}`}>
                <h3 className={dashboardStyles.widgetTitle}>Gastos por Categoría</h3>
                <Link href="/es/reportes" className={dashboardStyles.widgetLink}>Reportes</Link>
            </div>
            
            {isLoading ? (
                <div className={styles.loadingContainer}>
                    Cargando gráfico...
                </div>
            ) : spendingData.length === 0 ? (
                <div className={styles.loadingContainer}>
                    No hay gastos registrados en el periodo.
                </div>
            ) : (
                <div className={styles.container}>
                    <div className={styles.chartWrapper}>
                        {mounted && (
                            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                                <BarChart
                                    data={spendingData}
                                    layout="vertical"
                                    margin={{ top: 10, right: 10, left: -10, bottom: 5 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                                    <XAxis
                                        type="number"
                                        tickLine={false}
                                        axisLine={false}
                                        tick={{ fill: 'var(--text-light)', fontSize: 10, fontWeight: 500 }}
                                        tickFormatter={(val) => `$${val}`}
                                    />
                                    <YAxis
                                        dataKey="name"
                                        type="category"
                                        tickLine={false}
                                        axisLine={false}
                                        tick={{ fill: 'var(--text-main)', fontSize: 10, fontWeight: 600 }}
                                        width={75}
                                    />
                                    <Tooltip 
                                        content={<ChartTooltip valueFormatter={(val) => formatCurrency(val)} />} 
                                    />
                                    <Bar
                                        dataKey="value"
                                        name="Gasto"
                                        radius={[0, 4, 4, 0]}
                                        maxBarSize={16}
                                    >
                                        {spendingData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            )}
        </Card>
    );
}
