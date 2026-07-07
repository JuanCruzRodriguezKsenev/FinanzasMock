"use client";

import React from 'react';
import styles from './Header.module.css';
import { Button } from '@/shared/ui/Button/Button';

interface HeaderProps {
    greeting: string;
    subtitle: string;
    onActionClick?: () => void;
    actionLabel?: string;
}

export const Header: React.FC<HeaderProps> = ({
    greeting,
    subtitle,
    onActionClick,
    actionLabel = 'Nueva transacción'
}) => {
    return (
        <header className={styles.header}>
            <div>
                <h1 className={styles.greeting}>{greeting}</h1>
                <p className={styles.subtitle}>{subtitle}</p>
            </div>
            <div className={styles.actions}>
                <div className={styles.datepicker}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                    <span>1 may – 31 may 2024</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                </div>
                <button className={styles.notificationBtn}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                    <span className={styles.badge}>3</span>
                </button>
                {onActionClick && (
                    <Button onClick={onActionClick} icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>}>
                        {actionLabel}
                    </Button>
                )}
            </div>
        </header>
    );
};
