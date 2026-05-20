import React from 'react';
import styles from './Card.module.css';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    noPadding?: boolean;
    interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({
    children,
    className = '',
    noPadding = false,
    interactive = false
}) => {
    const classes = [
        styles.card,
        noPadding ? styles.noPadding : '',
        interactive ? styles.interactive : '',
        className
    ].filter(Boolean).join(' ');

    return (
        <div className={classes}>
            {children}
        </div>
    );
};
