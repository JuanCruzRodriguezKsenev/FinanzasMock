"use client";

import React from 'react';
import { Card } from '@/shared/ui/Card/Card';
import { Sparkline } from '@/shared/ui/Sparkline/Sparkline';
import styles from '../styles/Dashboard.module.css';

interface MetricCardProps {
    title: string;
    value: string;
    trendLabel: string;
    isInverted?: boolean;
    icon: React.ReactNode;
    iconBg: string;
    iconColor: string;
    sparklineData: number[];
}

export const MetricCard: React.FC<MetricCardProps> = ({
    title,
    value,
    trendLabel,
    isInverted = false,
    icon,
    iconBg,
    iconColor,
    sparklineData,
}) => {
    const first = sparklineData[0] ?? 0;
    const last  = sparklineData[sparklineData.length - 1] ?? 0;

    const isRising = last > first;
    const isGood   = isInverted ? !isRising : isRising;

    const pct   = first !== 0
        ? ((Math.abs(last - first) / first) * 100).toFixed(1)
        : '0.0';
    const arrow = isRising ? '↑' : '↓';
    const color = isGood ? '#10b981' : '#f43f5e';

    return (
        <Card className={styles.metricCard}>
            <div className={styles.metricCardHeader}>
                <span className={styles.metricCardTitle}>{title}</span>
                <div className={styles.metricIconBox} style={{ background: iconBg, color: iconColor }}>
                    {icon}
                </div>
            </div>
            <div className={styles.metricValue}>{value}</div>
            <div className={`${styles.metricTrend} ${isGood ? styles.trendUp : styles.trendDown}`}>
                {arrow} {pct}% <span className={styles.trendLabel}>{trendLabel}</span>
            </div>
            <div className={styles.metricSparkline}>
                <Sparkline data={sparklineData} color={color} />
            </div>
        </Card>
    );
};