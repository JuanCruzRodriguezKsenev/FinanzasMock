"use client";

import React from 'react';
import styles from './Button.module.css';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'danger';
    isLoading?: boolean;
    icon?: React.ReactNode;
}

export function Button({
    children,
    variant = 'primary',
    isLoading = false,
    icon,
    className = '',
    ...props
}: ButtonProps) {
    const variantClass = styles[variant] || styles.primary;
    
    return (
        <button 
            className={`${styles.btn} ${variantClass} ${className}`}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? (
                <span className={styles.spinner} aria-label="Cargando" />
            ) : (
                icon && <span className={styles.icon}>{icon}</span>
            )}
            <span>{children}</span>
        </button>
    );
}
