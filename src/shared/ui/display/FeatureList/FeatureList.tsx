"use client";

import React from 'react';
import styles from './FeatureList.module.css';

export interface FeatureListProps {
    items: string[];
}

export function FeatureList({ items }: FeatureListProps) {
    return (
        <ul className={styles.list}>
            {items.map((item, index) => (
                <li key={index} className={styles.item}>
                    <span className={styles.iconContainer}>
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className={styles.checkmark}
                        >
                            <polyline points="20 6 9 17 4 12" />
                        </svg>
                    </span>
                    <span className={styles.text}>{item}</span>
                </li>
            ))}
        </ul>
    );
}
