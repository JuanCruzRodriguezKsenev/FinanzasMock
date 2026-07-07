import React from 'react';
import styles from './LoadingState.module.css';

export interface LoadingStateProps {
    message?: string;
    height?: string;
}

export function LoadingState({
    message = 'Cargando...',
    height = '140px'
}: LoadingStateProps) {
    return (
        <div className={styles.container} style={{ height }}>
            <div className={styles.spinner} aria-label="Cargando" />
            <p className={styles.message}>{message}</p>
        </div>
    );
}
