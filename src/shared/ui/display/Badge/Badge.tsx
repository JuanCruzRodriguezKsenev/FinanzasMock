import React from 'react';
import styles from './Badge.module.css';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'primary' | 'success' | 'danger' | 'warning' | 'neutral' | 'purple';
    icon?: React.ReactNode;
    className?: string;
}

export function Badge({
    children,
    variant = 'primary',
    icon,
    className = ''
}: BadgeProps) {
    return (
        <div className={`${styles.badge} ${styles[variant]} ${className}`}>
            {icon && <span className={styles.icon}>{icon}</span>}
            {children}
        </div>
    );
}
