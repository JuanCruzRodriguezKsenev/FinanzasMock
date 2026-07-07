"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/display/Card/Card';
import { ChartTooltip } from '@/shared/ui/display/ChartTooltip/ChartTooltip';
import { formatCurrency } from '@/shared/utils/format';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid
} from 'recharts';
import { useInvestments } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './InvestmentEvolution.module.css';

interface EvolutionPoint {
    date: string;
    value: number;
}

export function InvestmentEvolution() {
    const [mounted, setMounted] = useState(false);
    const { data, isLoading } = useInvestments();

    useEffect(() => {
        setMounted(true);
    }, []);

    const { evolutionData, currentValue, growthPercentage } = useMemo(() => {
        const evo: EvolutionPoint[] = data?.evolution || [];
        let latest = 0;
        let growth = 0;
        
        if (evo.length > 0) {
            latest = evo[evo.length - 1].value;
            
            if (evo.length > 1) {
                const initial = evo[0].value;
                growth = ((latest - initial) / initial) * 100;
            }
        }
        
        return {
            evolutionData: evo,
            currentValue: latest,
            growthPercentage: growth
        };
    }, [data]);

    return (
        <Card noPadding>
            <div className={`${dashboardStyles.widgetHeader} ${styles.widgetHeaderPadding}`}>
                <div>
                    <h3 className={dashboardStyles.widgetTitle}>Evolución de Cartera</h3>
                </div>
                <Link href="/es/inversiones" className={dashboardStyles.widgetLink}>Ver inversiones</Link>
            </div>
            
            {isLoading ? (
                <div className={dashboardStyles.emptyContainer}>
                    Cargando gráfico...
                </div>
            ) : evolutionData.length === 0 ? (
                <div className={dashboardStyles.emptyContainer}>
                    No hay datos de evolución disponibles.
                </div>
            ) : (
                <div className={styles.container}>
                    <div className={styles.summaryBlock}>
                        <h4 className={styles.currentVal}>{formatCurrency(currentValue)}</h4>
                        <span 
                            className={styles.growthBadge} 
                            style={{ color: growthPercentage >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}
                        >
                            {growthPercentage >= 0 ? '▲' : '▼'} {Math.abs(growthPercentage).toFixed(1)}% (Histórico)
                        </span>
                    </div>

                    <div className={styles.chartWrapper}>
                        {mounted && (
                            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                                <AreaChart data={evolutionData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="invEvolutionGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.25} />
                                            <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        tickLine={false}
                                        axisLine={false}
                                        tick={{ fill: 'var(--text-light)', fontSize: 10, fontWeight: 500 }}
                                    />
                                    <YAxis
                                        tickLine={false}
                                        axisLine={false}
                                        tick={{ fill: 'var(--text-light)', fontSize: 10, fontWeight: 500 }}
                                        tickFormatter={(val) => `$${val / 1000}k`}
                                    />
                                    <Tooltip 
                                        content={<ChartTooltip valueFormatter={(val) => formatCurrency(val)} />} 
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="value"
                                        name="Cartera"
                                        stroke="var(--color-primary)"
                                        strokeWidth={2.5}
                                        fillOpacity={1}
                                        fill="url(#invEvolutionGrad)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            )}
        </Card>
    );
}
