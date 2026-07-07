"use client";

import React from 'react';
import styles from './ListItem.module.css';

export interface ListItemProps {
    icon?: React.ReactNode;
    iconBg?: string;
    iconColor?: string;
    title: string;
    subtitle?: string;
    rightContent?: React.ReactNode;
    onClick?: () => void;
    className?: string;
}

export function ListItem({
    icon,
    iconBg,
    iconColor,
    title,
    subtitle,
    rightContent,
    onClick,
    className = ''
}: ListItemProps) {
    const isClickable = !!onClick;
    const itemClass = [
        styles.item,
        isClickable ? styles.clickable : '',
        className
    ].filter(Boolean).join(' ');

    const iconStyle: React.CSSProperties = {};
    if (iconBg) iconStyle.backgroundColor = iconBg;
    if (iconColor) iconStyle.color = iconColor;

    return (
        <div className={itemClass} onClick={onClick} role={isClickable ? 'button' : undefined} tabIndex={isClickable ? 0 : undefined}>
            {icon && (
                <div className={styles.iconCircle} style={iconStyle}>
                    {icon}
                </div>
            )}
            <div className={styles.content}>
                <div className={styles.title}>{title}</div>
                {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
            </div>
            {rightContent && (
                <div className={styles.rightContent}>
                    {rightContent}
                </div>
            )}
        </div>
    );
}
