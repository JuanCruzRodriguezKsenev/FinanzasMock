"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/shared/ui/Card/Card';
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
import dashboardStyles from '../styles/Dashboard.module.css';
import styles from './CashflowChart.module.css';

interface CustomTooltipProps {
    active?: boolean;
    payload?: Array<{
        name: string;
        value: number;
        color: string;
        payload: { name: string };
    }>;
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
        return (
            <div className={styles.tooltipContainer}>
                <p className={styles.tooltipTitle}>{payload[0].payload.name}</p>
                {payload.map((p) => (
                    <div key={p.name} className={styles.tooltipItem}>
                        <span className={styles.tooltipDot} style={{ background: p.color }} />
                        <span className={styles.tooltipLabel}>{p.name}:</span>
                        <strong className={styles.tooltipValue}>
                            ${p.value.toLocaleString('en-US', { minimumFractionDigits: 0 })}
                        </strong>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

interface CashflowPoint {
    name: string;
    ingresos: number;
    gastos: number;
    ahorro: number;
}

export const CashflowChart: React.FC = () => {
    const [mounted, setMounted] = useState(false);
    const [chartData, setChartData] = useState<CashflowPoint[]>([]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true);

        fetch('/api/cashflow')
            .then((res) => res.json())
            .then((data) => {
                if (Array.isArray(data)) {
                    setChartData(data);
                } else if (data && Array.isArray(data.points)) {
                    setChartData(data.points);
                } else if (data && Array.isArray(data.monthly)) {
                    // Fallback to monthly format
                    setChartData(data.monthly.map((m: { month: string; ingresos: number; gastos: number; ahorro: number }) => ({
                        name: m.month,
                        ingresos: m.ingresos,
                        gastos: m.gastos,
                        ahorro: m.ahorro
                    })));
                } else {
                    setChartData([]);
                }
            })
            .catch((err) => console.error("Error loading cashflow chart data:", err));
    }, []);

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
                <select className={styles.chartPeriodSelect} defaultValue="Mensual">
                    <option value="Diario">Diario</option>
                    <option value="Semanal">Semanal</option>
                    <option value="Mensual">Mensual</option>
                </select>
            </div>
            
            <div className={styles.chartLegend}>
                <span className={styles.chartLegendItem}>
                    <span className={styles.legendDotSm} style={{ background: '#10b981' }}></span> Ingresos
                </span>
                <span className={styles.chartLegendItem}>
                    <span className={styles.legendDotSm} style={{ background: '#f43f5e' }}></span> Gastos
                </span>
                <span className={styles.chartLegendItem}>
                    <span className={styles.legendDotSm} style={{ background: '#0a52f5' }}></span> Ahorro
                </span>
            </div>

            <div className={styles.chartWrapper}>
                {!mounted || chartData.length === 0 ? (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)', fontSize: 'var(--fs-xs)' }}>
                        Cargando gráfico...
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                        <ComposedChart data={chartData} margin={{ top: 10, right: -5, left: -15, bottom: 0 }}>
                            <defs>
                                <linearGradient id="ahorroGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#0a52f5" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#0a52f5" stopOpacity={0.0} />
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
                                yAxisId="left" 
                                orientation="left" 
                                tickLine={false} 
                                axisLine={false} 
                                tick={{ fill: 'var(--text-light)', fontSize: 10, fontWeight: 500 }}
                                tickFormatter={(val) => `$${val / 1000}k`}
                            />
                            <YAxis 
                                yAxisId="right" 
                                orientation="right" 
                                tickLine={false} 
                                axisLine={false} 
                                tick={{ fill: 'var(--text-light)', fontSize: 10, fontWeight: 500 }}
                                tickFormatter={(val) => `$${val / 1000}k`}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar 
                                yAxisId="left" 
                                dataKey="ingresos" 
                                name="Ingresos" 
                                fill="#10b981" 
                                radius={[3, 3, 0, 0]} 
                                maxBarSize={12} 
                            />
                            <Bar 
                                yAxisId="left" 
                                dataKey="gastos" 
                                name="Gastos" 
                                fill="#f43f5e" 
                                radius={[3, 3, 0, 0]} 
                                maxBarSize={12} 
                            />
                            <Line 
                                yAxisId="right" 
                                type="monotone" 
                                dataKey="ahorro" 
                                name="Ahorro" 
                                stroke="#0a52f5" 
                                strokeWidth={2.5} 
                                dot={{ r: 3, fill: '#fff', stroke: '#0a52f5', strokeWidth: 2 }} 
                                activeDot={{ r: 5 }} 
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                )}
            </div>
        </Card>
    );
};
