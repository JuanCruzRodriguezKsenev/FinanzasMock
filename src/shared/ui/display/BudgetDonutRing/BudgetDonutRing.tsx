"use client";

import React from 'react';
import styles from './BudgetDonutRing.module.css';

interface BudgetDonutRingProps {
    /** Porcentaje consumido (0–100) */
    percentage: number;
    /** Tamaño total del SVG en px */
    size?: number;
    /** Grosor del trazo */
    strokeWidth?: number;
    /** Texto debajo del porcentaje */
    label?: string;
    className?: string;
    isOverLimit?: boolean;
}

export function BudgetDonutRing({
    percentage,
    size = 110,
    strokeWidth = 9,
    label = 'consumido',
    className = '',
    isOverLimit = false,
}: BudgetDonutRingProps) {
    const safePct = Math.min(Math.max(percentage, 0), 100);
    const radius = (size / 2) - (strokeWidth / 2);
    const circumference = 2 * Math.PI * radius;
    const targetOffset = circumference * (1 - safePct / 100);

    const strokeColor = isOverLimit ? 'var(--color-danger)' : 'url(#budgetDonutGrad)';

    return (
        <div className={`${styles.donutSection} ${className}`}>
            <div className={styles.donutWrapper} style={{ width: size, height: size }}>
                <svg
                    className={styles.donutSvg}
                    viewBox={`0 0 ${size} ${size}`}
                    width={size}
                    height={size}
                >
                    <defs>
                        <linearGradient id="budgetDonutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="50%" stopColor="#8b5cf6" />
                            <stop offset="100%" stopColor="#06b6d4" />
                        </linearGradient>
                    </defs>
                    <circle
                        className={styles.donutTrack}
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        strokeWidth={strokeWidth}
                    />
                    <circle
                        className={styles.donutFill}
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        strokeWidth={strokeWidth}
                        stroke={strokeColor}
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference}
                        style={{
                            '--circumference': circumference,
                            '--target-offset': targetOffset,
                        } as React.CSSProperties}
                    />
                </svg>
                <div className={styles.donutCenter}>
                    <span 
                        className={styles.donutPct}
                        style={{ color: isOverLimit ? 'var(--color-danger)' : undefined }}
                    >
                        {isOverLimit ? 'Excedido' : `${safePct}%`}
                    </span>
                    {label && <span className={styles.donutLabel}>{label}</span>}
                </div>
            </div>
        </div>
    );
}
