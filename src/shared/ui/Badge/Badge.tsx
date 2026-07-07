import React from 'react';
import styles from './Badge.module.css';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'primary' | 'success' | 'danger' | 'warning' | 'neutral';
    icon?: React.ReactNode;
    className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
    children,
    variant = 'primary',
    icon,
    className = ''
}) => {
    return (
        <div className={`${styles.badge} ${styles[variant]} ${className}`}>
            {icon && <span className={styles.icon}>{icon}</span>}
            {children}
        </div>
    );
};
