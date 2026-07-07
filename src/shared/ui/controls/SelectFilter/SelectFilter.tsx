"use client";

import React from 'react';
import styles from './SelectFilter.module.css';

interface Option {
    value: string;
    label: string;
}

interface SelectFilterProps {
    value: string;
    onChange: (value: string) => void;
    options: Option[];
    maxWidth?: string;
}

export function SelectFilter({
    value,
    onChange,
    options,
    maxWidth = "180px"
}: SelectFilterProps) {
    return (
        <div 
            className={styles.container}
            style={{ maxWidth: maxWidth }}
        >
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={styles.select}
            >
                {options.map((opt, index) => (
                    <option 
                        key={`${opt.value}-${index}`} 
                        value={opt.value} 
                        className={styles.option}
                    >
                        {opt.label}
                    </option>
                ))}
            </select>
            <svg 
                width="12" 
                height="12" 
                viewBox="0 0 24 24" 
                fill="none" 
                strokeWidth="2.5"
                className={styles.icon}
            >
                <polyline points="6 9 12 15 18 9"/>
            </svg>
        </div>
    );
}
