"use client";

import React from 'react';
import styles from './Tabs.module.css';

export interface TabItem {
    key: string;
    label: string;
}

export interface TabsProps {
    tabs: TabItem[];
    activeTab: string;
    onChange: (key: string) => void;
    className?: string;
}

export function Tabs({
    tabs,
    activeTab,
    onChange,
    className = ''
}: TabsProps) {
    return (
        <div className={`${styles.tabsContainer} ${className}`}>
            <div className={styles.tabsList} role="tablist">
                {tabs.map((tab) => {
                    const isActive = tab.key === activeTab;
                    return (
                        <button
                            key={tab.key}
                            role="tab"
                            aria-selected={isActive}
                            className={`${styles.tabButton} ${isActive ? styles.active : ''}`}
                            onClick={() => onChange(tab.key)}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
