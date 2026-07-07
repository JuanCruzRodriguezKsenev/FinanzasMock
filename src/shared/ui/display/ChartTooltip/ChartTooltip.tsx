"use client";

import React from 'react';
import styles from './ChartTooltip.module.css';

export interface ChartTooltipProps {
    active?: boolean;
    payload?: any[];
    label?: string;
    valueFormatter?: (value: any, name: string, payloadItem?: any) => string;
}

export function ChartTooltip({
    active,
    payload,
    label,
    valueFormatter
}: ChartTooltipProps) {
    if (active && payload && payload.length) {
        return (
            <div className={styles.container}>
                {label && <p className={styles.title}>{label}</p>}
                {payload
                    .filter(item => item.name !== 'spacer')
                    .map((item, index) => {
                        const color = item.color || item.stroke || item.fill || 'var(--text-main)';
                        const formattedValue = valueFormatter 
                            ? valueFormatter(item.value, item.name, item)
                            : typeof item.value === 'number' 
                                ? `$${item.value.toLocaleString()}` 
                                : String(item.value);
                        
                        return (
                            <div key={index} className={styles.row}>
                                <span className={styles.dot} style={{ backgroundColor: color }} />
                                <span className={styles.name}>{item.name === 'val' ? 'Monto' : item.name}:</span>
                                <strong className={styles.value}>{formattedValue}</strong>
                            </div>
                        );
                    })}
            </div>
        );
    }
    return null;
}
