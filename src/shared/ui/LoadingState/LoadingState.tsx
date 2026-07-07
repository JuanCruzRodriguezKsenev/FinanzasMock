import React from 'react';
import styles from './LoadingState.module.css';

export interface LoadingStateProps {
    message?: string;
    height?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
    message = 'Cargando...',
    height = '140px'
}) => {
    return (
        <div className={styles.container} style={{ height }}>
            <div className={styles.spinner} aria-label="Cargando" />
            <p className={styles.message}>{message}</p>
        </div>
    );
};
