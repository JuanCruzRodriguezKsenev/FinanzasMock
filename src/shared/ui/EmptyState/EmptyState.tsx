import React from 'react';
import styles from './EmptyState.module.css';

export interface EmptyStateProps {
    message: string;
    icon?: React.ReactNode;
    padding?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    message,
    icon,
    padding = '2rem 1.5rem'
}) => {
    return (
        <div className={styles.container} style={{ padding }}>
            {icon && <div className={styles.icon}>{icon}</div>}
            <p className={styles.message}>{message}</p>
        </div>
    );
};
