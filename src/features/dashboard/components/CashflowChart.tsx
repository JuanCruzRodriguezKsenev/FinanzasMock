"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Card } from '@/shared/ui/display/Card/Card';
import { PeriodSelector } from '@/shared/ui/controls/PeriodSelector/PeriodSelector';
import { ChartTooltip } from '@/shared/ui/display/ChartTooltip/ChartTooltip';
import {
    ResponsiveContainer,
    ComposedChart,
    Bar,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid
} from 'recharts';
import { useCashflow } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './CashflowChart.module.css';

interface CashflowPoint {
    name: string;
    ingresos: number;
    gastos: number;
    ahorro: number;
}

export function CashflowChart() {
    const [mounted, setMounted] = useState(false);
    const [selectedPeriod, setSelectedPeriod] = useState('Mensual');
    const { data, isLoading } = useCashflow(selectedPeriod);

    useEffect(() => {
        setMounted(true);
    }, []);

    const chartData = useMemo<CashflowPoint[]>(() => {
        if (!data) return [];
        if (Array.isArray(data)) {
            return data;
        } else if (data && Array.isArray(data.points)) {
            return data.points;
        } else if (data && Array.isArray(data.monthly)) {
            return data.monthly.map((m: { month: string; ingresos: number; gastos: number; ahorro: number }) => ({
                name: m.month,
                ingresos: m.ingresos,
                gastos: m.gastos,
                ahorro: m.ahorro
            }));
        }
        return [];
    }, [data]);

    return (
        <Card className={styles.cashflowCard}>
            <div className={dashboardStyles.widgetHeader}>
                <div className={dashboardStyles.widgetTitleWrap}>
                    <h2 className={dashboardStyles.widgetTitle}>Resumen de flujo de efectivo</h2>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" x2="12" y1="8" y2="12" />
                        <line x1="12" x2="12.01" y1="16" y2="16" />
                    </svg>
                </div>
                <PeriodSelector
                    selectedPeriod={selectedPeriod}
                    onChange={setSelectedPeriod}
                    periods={['Diario', 'Semanal', 'Mensual']}
                />
            </div>

            <div className={styles.chartLegend}>
                <span className={styles.chartLegendItem}>
                    <span className={`${styles.legendDotSm} ${styles.successBg}`}></span> Ingresos
                </span>
                <span className={styles.chartLegendItem}>
                    <span className={`${styles.legendDotSm} ${styles.dangerBg}`}></span> Gastos
                </span>
                <span className={styles.chartLegendItem}>
                    <span className={`${styles.legendDotSm} ${styles.primaryBg}`}></span> Ahorro
                </span>
            </div>

            <div className={styles.chartWrapper}>
                {!mounted || isLoading || chartData.length === 0 ? (
                    <div className={styles.loadingContainer}>
                        Cargando gráfico...
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                        <ComposedChart data={chartData} margin={{ top: 10, right: 5, left: -15, bottom: 0 }}>
                            <defs>
                                <linearGradient id="ahorroGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                            <XAxis
                                dataKey="name"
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
                            <Tooltip content={<ChartTooltip />} />
                            <Bar
                                dataKey="ingresos"
                                name="Ingresos"
                                fill="var(--color-success)"
                                radius={[3, 3, 0, 0]}
                                maxBarSize={12}
                            />
                            <Bar
                                dataKey="gastos"
                                name="Gastos"
                                fill="var(--color-danger)"
                                radius={[3, 3, 0, 0]}
                                maxBarSize={12}
                            />
                            <Line
                                type="monotone"
                                dataKey="ahorro"
                                name="Ahorro"
                                stroke="var(--color-primary)"
                                strokeWidth={2.5}
                                dot={{ r: 3, fill: '#fff', stroke: 'var(--color-primary)', strokeWidth: 2 }}
                                activeDot={{ r: 5 }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                )}
            </div>
        </Card>
    );
}
