"use client";

import React from 'react';
import styles from './PeriodSelector.module.css';

interface PeriodSelectorProps {
    selectedPeriod: string;
    onChange: (period: string) => void;
    periods?: string[];
    className?: string;
}

const DEFAULT_PERIODS = ['1D', '1S', '1M', '6M', 'YTD', '1A', 'Todo'];

export function PeriodSelector({
    selectedPeriod,
    onChange,
    periods = DEFAULT_PERIODS,
    className = ''
}: PeriodSelectorProps) {
    return (
        <div className={`${styles.selectorContainer} ${className}`}>
            {periods.map((period) => {
                const isActive = period === selectedPeriod;
                return (
                    <button
                        key={period}
                        type="button"
                        className={`${styles.periodTab} ${isActive ? styles.periodTabActive : ''}`}
                        onClick={() => onChange(period)}
                        aria-pressed={isActive}
                    >
                        {period}
                    </button>
                );
            })}
        </div>
    );
}
