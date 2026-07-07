import React from 'react';
import { Card } from '@/shared/ui/Card/Card';
import styles from './MetricCard.module.css';

interface MetricCardProps {
    label?: string;
    title?: string;
    value: string | number;
    count?: string;
    trend?: {
        value: string;
        isPositive: boolean;
        label?: string;
    };
    icon: React.ReactNode;
    isDanger?: boolean;
    className?: string;
    iconBg?: string;     // Support custom background for icon
    iconColor?: string;  // Support custom color for icon
}

export const MetricCard: React.FC<MetricCardProps> = ({
    label,
    title,
    value,
    count,
    trend,
    icon,
    isDanger = false,
    className = '',
    iconBg,
    iconColor
}) => {
    const displayLabel = title || label || '';
    
    // Inline style for icon container if custom colors are supplied
    const iconStyle: React.CSSProperties = {};
    if (iconBg) iconStyle.backgroundColor = iconBg;
    if (iconColor) iconStyle.color = iconColor;

    return (
        <Card className={`${styles.metricCard} ${className}`}>
            <div className={styles.metricTop}>
                <div 
                    className={`${styles.metricIcon} ${!iconBg ? styles.iconBlue : ''}`}
                    style={iconStyle}
                >
                    {icon}
                </div>
                <span className={styles.metricLabel}>{displayLabel}</span>
            </div>
            <div className={`${styles.metricValue} ${isDanger ? styles.balanceNegative : ''}`}>
                {value}
            </div>
            {count && (
                <div className={styles.metricCount}>
                    {count}
                </div>
            )}
            {trend && (
                <div className={`${styles.metricTrend} ${trend.isPositive ? styles.trendUp : styles.trendDown}`}>
                    <span>{trend.isPositive ? '↑' : '↓'} {trend.value}</span>
                    {trend.label && <span className={styles.trendLabel}> {trend.label}</span>}
                </div>
            )}
        </Card>
    );
};
