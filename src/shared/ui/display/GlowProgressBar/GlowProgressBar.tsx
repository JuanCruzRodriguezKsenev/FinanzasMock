"use client";

import React from 'react';
import styles from './GlowProgressBar.module.css';

interface GlowProgressBarProps {
    /** Porcentaje de llenado (0–100) */
    percentage: number;
    /** Color sólido o gradiente CSS de la barra */
    color: string;
    /** Altura de la barra */
    height?: string;
    /** Habilitar animación de entrada */
    animated?: boolean;
    /** Delay de la animación (ej: "0.4s") */
    animationDelay?: string;
    className?: string;
}

export function GlowProgressBar({
    percentage,
    color,
    height = '5px',
    animated = true,
    animationDelay = '0s',
    className = '',
}: GlowProgressBarProps) {
    const safePercentage = Math.min(Math.max(percentage, 0), 100);
    const hasProgress = safePercentage > 0;

    return (
        <div
            className={`${styles.track} ${className}`}
            style={{ height }}
        >
            <div
                className={`${styles.fill} ${animated ? styles.animated : styles.noAnimation}`}
                style={{
                    '--bar-target-width': `${safePercentage}%`,
                    '--bar-min-width': hasProgress ? height : '0px',
                    background: color,
                    animationDelay: animated ? animationDelay : undefined,
                    width: animated ? undefined : `${safePercentage}%`,
                    minWidth: hasProgress ? height : '0px',
                } as React.CSSProperties}
            />
        </div>
    );
}
