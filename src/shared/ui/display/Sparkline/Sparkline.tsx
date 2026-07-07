"use client";

import React, { useId, useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area, YAxis, Tooltip } from 'recharts';
import styles from './Sparkline.module.css';

function getMonthsLabelSequence(length: number, lang: string = 'es') {
    const labels = [];
    const currentDate = new Date();
    for (let i = 0; i < length; i++) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - (length - 1 - i), 1);
        const monthStr = date.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', { month: 'short' });
        const yearStr = date.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', { year: '2-digit' });
        // Quitar el punto en español (ej: "may.") y capitalizar
        const cleanMonth = monthStr.replace('.', '');
        const formattedMonth = cleanMonth.charAt(0).toUpperCase() + cleanMonth.slice(1);
        labels.push(`${formattedMonth} ${yearStr}`);
    }
    return labels;
}

function CustomMiniTooltip({ active, payload }: any) {
    if (active && payload && payload.length) {
        const dataPoint = payload[0].payload;
        const val = dataPoint.value;
        const monthLabel = dataPoint.label;
        const pctChange = dataPoint.pctChange;
        const isInverted = dataPoint.isInverted;

        const formatted = typeof val === 'number'
            ? (val < 0 ? `-$${Math.abs(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)
            : String(val);

        const isPositive = pctChange >= 0;
        const isNeutral = pctChange === 0 || pctChange === null;
        const isGood = isInverted ? pctChange < 0 : pctChange > 0;

        let pctColor = 'var(--text-secondary, #94a3b8)';
        if (!isNeutral) {
            pctColor = isGood ? 'var(--color-success, #10b981)' : 'var(--color-danger, #ef4444)';
        }

        const formattedPct = pctChange !== null
            ? `${isPositive ? '+' : ''}${pctChange.toFixed(1)}%`
            : null;

        return (
            <div className={styles.tooltipContainer}>
                <div className={styles.tooltipHeader}>
                    {monthLabel}
                </div>
                <div className={styles.tooltipBody}>
                    <span className={styles.tooltipValue}>{formatted}</span>
                    {formattedPct !== null && (
                        <span className={styles.tooltipPct} style={{ color: pctColor }}>
                            {formattedPct}
                        </span>
                    )}
                </div>
            </div>
        );
    }
    return null;
}

interface SparklineProps {
    data: number[];
    color: string;
    height?: number | string;
    lang?: string;
    isInverted?: boolean;
}

export function Sparkline({
    data,
    color,
    height = '100%',
    lang = 'es',
    isInverted = false,
}: SparklineProps) {
    const id = useId();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const handle = requestAnimationFrame(() => {
            setMounted(true);
        });
        return () => cancelAnimationFrame(handle);
    }, []);

    if (!mounted || !data || data.length < 2) {
        return <div className={styles.sparklineWrapper} style={{ height }} />;
    }

    const labels = getMonthsLabelSequence(data.length, lang);
    const chartData = data.map((val, i) => {
        let pctChange = null;
        if (i > 0) {
            const prevVal = data[i - 1];
            pctChange = prevVal !== 0 ? ((val - prevVal) / Math.abs(prevVal)) * 100 : 0;
        }
        return {
            value: val,
            index: i,
            label: labels[i],
            pctChange,
            isInverted
        };
    });

    const safeId = id.replace(/:/g, '');
    const gradientId = `sparkline-gradient-${safeId}`;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min;
    
    // Add 3% margin top and bottom to prevent stroke clipping at layout boundaries
    const padding = range === 0 ? 1 : range * 0.03;
    const domainMin = min - padding;
    const domainMax = max + padding;

    return (
        <div className={styles.sparklineWrapper} style={{ height }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%"  stopColor={color} stopOpacity={0.4} />
                            <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                        </linearGradient>
                    </defs>
                    <YAxis domain={[domainMin, domainMax]} hide />
                    <Tooltip
                        content={<CustomMiniTooltip />}
                        cursor={{ stroke: 'rgba(255, 255, 255, 0.15)', strokeWidth: 1 }}
                        isAnimationActive={false}
                    />
                    <Area
                        type="monotone"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={2}
                        fillOpacity={1}
                        fill={`url(#${gradientId})`}
                        isAnimationActive={false}
                        dot={false}
                        activeDot={{ r: 3, stroke: color, strokeWidth: 1, fill: '#fff' }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}