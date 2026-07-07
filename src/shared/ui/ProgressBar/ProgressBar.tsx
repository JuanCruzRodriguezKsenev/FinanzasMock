"use client";

import React from 'react';
import styles from './ProgressBar.module.css';

interface ProgressBarProps {
    percentage: number;
    color?: string;
    height?: string;
    className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
    percentage,
    color,
    height = '0.5rem',
    className = '',
}) => {
    // Asegurar que el porcentaje esté entre 0 y 100
    const safePercentage = Math.min(Math.max(percentage, 0), 100);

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
};
