"use client";

import React from 'react';
import styles from './MetricsGrid.module.css';

interface MetricsGridProps {
    children: React.ReactNode;
    className?: string;
}

export function MetricsGrid({
    children,
    className = '',
}: MetricsGridProps) {
    return (
        <div className={`${styles.metricsGrid} ${className}`}>
            {children}
        </div>
    );
}
