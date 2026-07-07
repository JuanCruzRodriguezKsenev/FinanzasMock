"use client";

import React from 'react';
import styles from './Header.module.css';
import { Button } from '@/shared/ui/forms/Button/Button';

interface HeaderProps {
    title?: string;
    greeting?: string;
    subtitle?: string;
    actionLabel?: string;
    onActionClick?: () => void;
    actions?: React.ReactNode;
}

export function Header({
    title,
    greeting,
    subtitle,
    actionLabel,
    onActionClick,
    actions
}: HeaderProps) {
    const displayTitle = title || greeting || '';
    return (
        <header className={styles.header}>
            <div>
                <h1 className={styles.greeting}>{displayTitle}</h1>
                {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </div>
            {(actions || (actionLabel && onActionClick)) && (
                <div className={styles.actions}>
                    {actions}
                    {actionLabel && onActionClick && (
                        <Button onClick={onActionClick}>{actionLabel}</Button>
                    )}
                </div>
            )}
        </header>
    );
}
