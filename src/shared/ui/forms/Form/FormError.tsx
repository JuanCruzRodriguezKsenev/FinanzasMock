import React from 'react';
import styles from './Form.module.css';

interface FormErrorProps {
    error: string;
    className?: string;
}

export function FormError({ error, className = '' }: FormErrorProps) {
    if (!error) return null;
    return (
        <div 
            className={`${styles.formErrorAlert} ${className}`} 
            role="alert"
        >
            {error}
        </div>
    );
}
