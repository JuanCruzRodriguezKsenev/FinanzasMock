"use client";

import React from 'react';
import styles from './SearchInput.module.css';

interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    maxWidth?: string;
}

export function SearchInput({
    value,
    onChange,
    placeholder = "Buscar...",
    maxWidth = "320px"
}: SearchInputProps) {
    return (
        <div 
            className={styles.container}
            style={{ maxWidth: maxWidth }}
        >
            <svg 
                width="13" 
                height="13" 
                viewBox="0 0 24 24" 
                fill="none" 
                strokeWidth="2.5"
                className={styles.icon}
            >
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" x2="16.65" y1="21" y2="16.65"/>
            </svg>
            <input
                type="text"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={styles.input}
            />
        </div>
    );
}
