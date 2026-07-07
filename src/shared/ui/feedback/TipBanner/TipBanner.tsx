"use client";

import React from 'react';
import styles from './TipBanner.module.css';

interface TipBannerProps {
    text: string;
    icon?: React.ReactNode;
    linkText?: string;
    onLinkClick?: () => void;
    variant?: 'info' | 'warning' | 'danger';
    className?: string;
}

export function TipBanner({
    text,
    icon,
    linkText,
    onLinkClick,
    variant = 'info',
    className = ''
}: TipBannerProps) {
    // Default SVGs if icon prop is not supplied
    function getDefaultIcon() {
        switch (variant) {
            case 'warning':
                return (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" x2="12" y1="8" y2="12" />
                        <line x1="12" x2="12.01" y1="16" y2="16" />
                    </svg>
                );
            case 'danger':
                return (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
                        <line x1="12" x2="12" y1="8" y2="12" />
                        <line x1="12" x2="12.01" y1="16" y2="16" />
                    </svg>
                );
            case 'info':
            default:
                return (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" x2="12" y1="16" y2="12" />
                        <line x1="12" x2="12" y1="8" y2="8" />
                    </svg>
                );
        }
    }

    const variantClass = styles[variant] || styles.info;

    return (
        <div className={`${styles.banner} ${variantClass} ${className}`}>
            <div className={styles.leftSide}>
                <div className={styles.iconBox}>
                    {icon || getDefaultIcon()}
                </div>
                <span className={styles.text}>{text}</span>
            </div>
            {linkText && (
                <button 
                    type="button" 
                    className={styles.linkButton} 
                    onClick={onLinkClick}
                >
                    {linkText}
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="5" x2="19" y1="12" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                    </svg>
                </button>
            )}
        </div>
    );
}
