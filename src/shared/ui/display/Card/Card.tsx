import React from 'react';
import styles from './Card.module.css';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    noPadding?: boolean;
    interactive?: boolean;
    onClick?: () => void;
}

export function Card({
    children,
    className = '',
    noPadding = false,
    interactive = false,
    onClick
}: CardProps) {
    const isClickable = !!onClick;
    const classes = [
        styles.card,
        noPadding ? styles.noPadding : '',
        interactive || isClickable ? styles.interactive : '',
        className
    ].filter(Boolean).join(' ');

    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        if (onClick && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            onClick();
        }
    }

    return (
        <div
            className={classes}
            onClick={onClick}
            role={isClickable ? 'button' : undefined}
            tabIndex={isClickable ? 0 : undefined}
            onKeyDown={isClickable ? handleKeyDown : undefined}
        >
            {children}
        </div>
    );
}
