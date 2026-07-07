"use client";

import React from 'react';
import styles from './ProgressBar.module.css';

interface ProgressBarProps {
    percentage: number;
    color?: string;
    height?: string;
    className?: string;

    // Optional props for labeled progress bar layout
    label?: string;
    dotColor?: string;
    percentageLabel?: string;
    bottomLeftLabel?: string;
    bottomRightLabel?: string;
}

export function ProgressBar({
    percentage,
    color,
    height = '0.5rem',
    className = '',
    label,
    dotColor,
    percentageLabel,
    bottomLeftLabel,
    bottomRightLabel,
}: ProgressBarProps) {
    // Asegurar que el porcentaje esté entre 0 y 100
    const safePercentage = Math.min(Math.max(percentage, 0), 100);

    // If labeled props are provided, render the full labeled layout
    if (label || percentageLabel || bottomLeftLabel || bottomRightLabel) {
        return (
            <div className={`${styles.labeledContainer} ${className}`}>
                {(label || percentageLabel) && (
                    <div className={styles.topRow}>
                        <div className={styles.labelSection}>
                            {dotColor && (
                                <span 
                                    className={styles.legendDot} 
                                    style={{ backgroundColor: dotColor }} 
                                />
                            )}
                            <span className={styles.labelText}>{label}</span>
                        </div>
                        {percentageLabel && (
                            <span className={styles.percentageText}>{percentageLabel}</span>
                        )}
                    </div>
                )}
                <div 
                    className={styles.track} 
                    style={{ height }}
                >
                    <div 
                        className={styles.fill} 
                        style={{ 
                            width: `${safePercentage}%`, 
                            backgroundColor: color || 'var(--color-primary)' 
                        }} 
                    />
                </div>
                {(bottomLeftLabel || bottomRightLabel) && (
                    <div className={styles.bottomRow}>
                        <span className={styles.bottomLeftText}>{bottomLeftLabel}</span>
                        <span className={styles.bottomRightText}>{bottomRightLabel}</span>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div 
            className={`${styles.track} ${className}`} 
            style={{ height }}
        >
            <div 
                className={styles.fill} 
                style={{ 
                    width: `${safePercentage}%`, 
                    backgroundColor: color || 'var(--color-primary)' 
                }} 
            />
        </div>
    );
}
