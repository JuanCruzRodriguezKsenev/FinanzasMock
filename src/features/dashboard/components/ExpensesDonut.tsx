"use client";

import React from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/Card/Card';
import { DonutChart, DonutChartItem } from '@/shared/ui/DonutChart/DonutChart';
import dashboardStyles from '../styles/Dashboard.module.css';

import { useState, useEffect } from 'react';

const categoryColors: { [key: string]: string } = {
    'vivienda': '#0a52f5',
    'alimentación': '#10b981',
    'transporte': '#f59e0b',
    'entretenimiento': '#8b5cf6',
    'ahorro': '#0369a1',
    'compras': '#cbd5e1',
    'otros': '#cbd5e1'
};

interface Transaction {
    id: string;
    date: string;
    description: string;
    subDescription: string;
    account: string;
    accountSub: string;
    category: string;
    categoryIcon: string;
    categoryIconBg: string;
    categoryIconColor: string;
    type: 'income' | 'expense' | 'transfer';
    typeLabel: string;
    amount: number;
    paymentMethod: string;
    paymentMethodSub?: string;
    logoBg: string;
}

export const ExpensesDonut: React.FC = () => {
    const [donutData, setDonutData] = useState<DonutChartItem[]>([]);
    const [totalExpenses, setTotalExpenses] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/transactions')
            .then((res) => res.json())
            .then((txns: Transaction[]) => {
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
                    color: categoryColors[g.label.toLowerCase()] || '#cbd5e1',
                    label: g.label,
                    pct: total > 0 ? Math.round((g.amount / total) * 100) : 0,
                    val: `$${Math.round(g.amount).toLocaleString('en-US')}`
                }));
                
                // Sort items from highest percentage to lowest for aesthetic layout
                items.sort((a, b) => b.pct - a.pct);

                setDonutData(items);
                setTotalExpenses(total);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading expenses distribution:", err);
                setLoading(false);
            });
    }, []);

    const formatCurrency = (val: number) => {
        return `$${val.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    };

    return (
        <Card>
            <div className={dashboardStyles.widgetHeader}>
                <h3 className={dashboardStyles.widgetTitle}>Distribución de gastos</h3>
                <Link href="/es/reportes" className={dashboardStyles.widgetLink}>Ver reporte</Link>
            </div>
            {loading ? (
                <div style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)', fontSize: 'var(--fs-xs)' }}>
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
};
