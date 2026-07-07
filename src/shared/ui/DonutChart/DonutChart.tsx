"use client";

import React from 'react';
import styles from './DonutChart.module.css';

export interface DonutChartItem {
    color: string;
    label?: string;
    pct: number; // porcentaje (0-100)
    val?: string; // valor monetario/texto (opcional)
}

interface DonutChartProps {
    data: DonutChartItem[];
    centerValue: string;
    centerLabel: string;
    size?: number; // diámetro en px
    cutoutSize?: number; // diámetro del hueco en px
    showLegend?: boolean;
}

export const DonutChart: React.FC<DonutChartProps> = ({
    data,
    centerValue,
    centerLabel,
    size = 140,
    cutoutSize = 100,
    showLegend = false,
}) => {
    // Calcular el conic-gradient dinámicamente de forma inmutable para satisfacer al linter
    const gradientParts = data.map((item, idx) => {
        const start = data.slice(0, idx).reduce((sum, d) => sum + Math.max(0, d.pct), 0);
        const end = start + Math.max(0, item.pct);
        return `${item.color} ${start}% ${end}%`;
    });

    const totalPct = data.reduce((sum, d) => sum + Math.max(0, d.pct), 0);

    // Si la suma es menor a 100%, rellenamos el resto con el color de fondo neutro
    if (totalPct < 100) {
        gradientParts.push(`var(--border-subtle) ${totalPct}% 100%`);
    }

    const conicGradient = `conic-gradient(${gradientParts.join(', ')})`;

    return (
        <div className={styles.donutLayout}>
            {/* Círculo Gráfico */}
            <div 
                className={styles.donutRingChart}
                style={{ 
                    width: `${size}px`, 
                    height: `${size}px`, 
                    minWidth: `${size}px`,
                    background: conicGradient 
                }}
            >
                <div 
                    className={styles.donutCenterCutout}
                    style={{
                        width: `${cutoutSize}px`,
                        height: `${cutoutSize}px`,
                    }}
                >
                    <span className={styles.donutCenterValue}>{centerValue}</span>
                    <span className={styles.donutCenterLabel}>{centerLabel}</span>
                </div>
            </div>

            {/* Leyenda Opcional */}
            {showLegend && (
                <div className={styles.donutLegend}>
                    {data.map((item, idx) => (
                        <div key={item.label || idx} className={styles.donutLegendRow}>
                            <div className={styles.donutLegendLeft}>
                                <span 
                                    className={styles.legendDotSm} 
                                    style={{ background: item.color }} 
                                />
                                {item.label}
                            </div>
                            <div className={styles.donutLegendRight}>
                                <strong>{item.pct}%</strong>
                                {item.val && <span>{item.val}</span>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
