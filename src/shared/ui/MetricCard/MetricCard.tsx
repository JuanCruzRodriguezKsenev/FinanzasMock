"use client";

import React, { useContext } from 'react';
import { Card } from '@/shared/ui/display/Card/Card';
import { MetricsVisibilityContext } from '@/shared/ui/layout/MetricsSection/MetricsVisibilityContext';
import styles from './MetricCard.module.css';

interface MetricCardProps {
    title?: string;
    value?: string | number;
    count?: string;
    trend?: {
        value: string;
        isPositive: boolean;
        isRising?: boolean;
        label?: string;
    };
    icon?: React.ReactNode;
    isDanger?: boolean;
    className?: string;
    iconBg?: string;     // Support custom background for icon
    iconColor?: string;  // Support custom color for icon
    sparkline?: React.ReactNode; // New optional prop
    children?: React.ReactNode;  // New optional prop
    isLoading?: boolean; // New loading state prop
    variant?: 'default' | 'hero'; // Support variant for Hero Metric Card
    hasVisibilityToggle?: boolean; // Toggle eye visibility button
    valueLabel?: string; // Label for value if dual layout
    secondValue?: string | number; // Second value if dual layout
    secondValueLabel?: string; // Label for second value if dual layout
    progressBar?: React.ReactNode; // Optional progress bar slot
    progressLabel?: string;    // Optional progress label slot
    isMuted?: boolean;         // Muted/faded state prop
    isSensitive?: boolean;     // Opt-out from visibility obfuscation
}

export function MetricCard({
    title = '',
    value = '',
    count,
    trend,
    icon,
    isDanger = false,
    className = '',
    iconBg,
    iconColor,
    sparkline,
    children,
    isLoading = false,
    variant = 'default',
    hasVisibilityToggle = false,
    valueLabel,
    secondValue,
    secondValueLabel,
    progressBar,
    progressLabel,
    isMuted = false,
    isSensitive = true
}: MetricCardProps) {
    const { isContentVisible, toggleVisibility } = useContext(MetricsVisibilityContext);

    const displayValue = isSensitive && !isContentVisible && !isLoading && value !== undefined && value !== null ? '••••••' : value;
    const displaySecondValue = isSensitive && !isContentVisible && !isLoading && secondValue !== undefined && secondValue !== null ? '••••••' : secondValue;

    if (isLoading) {
        if (variant === 'hero') {
            return (
                <Card className={`${styles.heroCard} ${styles.pulse} ${className}`}>
                    <div className={styles.heroContent}>
                        <div className={styles.heroHeader}>
                            <div className={styles.heroSkeletonLabel} />
                        </div>
                        <div className={styles.heroSkeletonValue} />
                        <div className={styles.heroSkeletonTrend} />
                    </div>
                </Card>
            );
        }
        return (
            <Card className={`${styles.metricCard} ${styles.pulse} ${className}`}>
                <div className={styles.skeletonTop} />
                <div className={styles.skeletonValue} />
                <div className={styles.skeletonTrend} />
            </Card>
        );
    }

    if (variant === 'hero') {
        const defaultHeroIcon = (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
            </svg>
        );

        const toggleIcon = isContentVisible ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
            </svg>
        ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
            </svg>
        );

        return (
            <Card className={`${styles.heroCard} ${isMuted ? styles.heroCardMuted : ''} ${className}`}>
                <div className={styles.heroContent}>
                    <div className={styles.heroHeader}>
                        <span className={styles.heroLabel}>{title}</span>
                        {hasVisibilityToggle ? (
                            <button
                                type="button"
                                className={styles.visibilityButton}
                                onClick={toggleVisibility}
                                aria-label={isContentVisible ? "Ocultar saldos" : "Mostrar saldos"}
                                title={isContentVisible ? "Ocultar saldos" : "Mostrar saldos"}
                                disabled={isMuted}
                            >
                                {toggleIcon}
                            </button>
                        ) : (
                            <span className={styles.heroIcon}>
                                {icon || defaultHeroIcon}
                            </span>
                        )}
                    </div>
                    {secondValue !== undefined ? (
                        <div className={styles.dualValuesContainer}>
                            <div>
                                <div className={styles.dualValueLabel}>{valueLabel}</div>
                                <div className={styles.dualValue}>{isMuted ? "—" : displayValue}</div>
                            </div>
                            <div>
                                <div className={styles.dualValueLabel}>{secondValueLabel}</div>
                                <div className={styles.dualValue}>{isMuted ? "—" : displaySecondValue}</div>
                            </div>
                        </div>
                    ) : (
                        displayValue !== '' && <div className={styles.heroValue}>{isMuted ? "—" : displayValue}</div>
                    )}
                    {trend && !isMuted && (
                        <div className={styles.heroTrend}>
                            <span className={trend.isPositive ? styles.trendUp : styles.trendDown}>
                                {(trend.isRising !== undefined ? trend.isRising : trend.isPositive) ? '↑' : '↓'} {trend.value}
                            </span>
                            {trend.label && ` ${trend.label}`}
                        </div>
                    )}
                    {progressBar && !isMuted && (
                        <div className={styles.progressContainer}>
                            {progressBar}
                            {progressLabel && <div className={styles.progressLabel}>{progressLabel}</div>}
                        </div>
                    )}
                    {sparkline && !isMuted && (
                        <div className={styles.heroSparkline}>
                            {sparkline}
                        </div>
                    )}
                </div>
                {children}
            </Card>
        );
    }

    const displayLabel = title;
    
    // Inline style for icon container if custom colors are supplied
    const iconStyle: React.CSSProperties = {};
    if (iconBg) iconStyle.backgroundColor = iconBg;
    if (iconColor) iconStyle.color = iconColor;

    return (
        <Card className={`${styles.metricCard} ${isMuted ? styles.metricCardMuted : ''} ${className}`}>
            <div className={styles.metricTop}>
                <span className={styles.metricLabel}>{displayLabel}</span>
                {icon && (
                    <div 
                        className={`${styles.metricIcon} ${!iconBg ? styles.iconBlue : ''}`}
                        style={iconStyle}
                    >
                        {icon}
                    </div>
                )}
            </div>
            <div className={`${styles.metricValue} ${isDanger && !isMuted ? styles.balanceNegative : ''}`}>
                {isMuted ? "—" : displayValue}
            </div>
            {count && !isMuted && (
                <div className={styles.metricCount}>
                    {count}
                </div>
            )}
            {trend && !isMuted && (
                <div className={`${styles.metricTrend} ${trend.isPositive ? styles.trendUp : styles.trendDown}`}>
                    <span>{(trend.isRising !== undefined ? trend.isRising : trend.isPositive) ? '↑' : '↓'} {trend.value}</span>
                    {trend.label && <span className={styles.trendLabel}> {trend.label}</span>}
                </div>
            )}
            {sparkline && !isMuted && (
                <div className={styles.metricSparkline}>
                    {sparkline}
                </div>
            )}
            {children}
        </Card>
    );
}
