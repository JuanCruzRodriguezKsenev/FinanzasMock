"use client";

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import styles from './DonutChart.module.css';

export interface DonutChartItem {
    color: string;
    label?: string;
    pct: number;
}

interface DonutChartProps {
    data: DonutChartItem[];
    centerValue: string;
    centerLabel: string;
    size?: number;
    cutoutSize?: number;
    showLegend?: boolean;
}

export function DonutChart({
    data,
    centerValue,
    centerLabel,
    size = 120,
    cutoutSize = 85,
    showLegend = false,
}: DonutChartProps) {
    // Filtrar categorías sin porcentaje para evitar artefactos en el render
    const validData = data.filter(item => item.pct > 0);

    // Calcular el radio interior basado en la diferencia de diámetros
    const strokeWidth = (size - cutoutSize) / 2;
    const outerRadius = size / 2;
    const innerRadius = outerRadius - strokeWidth;

    return (
        <div className={styles.donutLayout}>
            {/* Contenedor relativo del gráfico circular */}
            <div className={styles.donutRingContainer} style={{ width: size, height: size }}>
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                    <PieChart>
                        <Pie
                            data={validData}
                            cx="50%"
                            cy="50%"
                            innerRadius={innerRadius}
                            outerRadius={outerRadius}
                            paddingAngle={0}
                            dataKey="pct"
                            startAngle={90}
                            endAngle={-270}
                            isAnimationActive={false}
                        >
                            {validData.map((entry, index) => (
                                <Cell 
                                    key={`cell-${index}`} 
                                    fill={entry.color} 
                                    stroke="none"
                                />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>

                {/* Texto flotante centrado de forma matemática absoluta */}
                <div className={styles.donutCenterCutout}>
                    <span className={styles.donutCenterValue}>{centerValue}</span>
                    <span className={styles.donutCenterLabel}>{centerLabel}</span>
                </div>
            </div>

            {/* Leyenda minimalista alineada */}
            {showLegend && (
                <div className={styles.donutLegend}>
                    {data.map((item, idx) => (
                        <div key={item.label || idx} className={styles.donutLegendRow}>
                            <div className={styles.donutLegendLeft}>
                                <span
                                    className={styles.legendDotSm}
                                    style={{ background: item.color }}
                                />
                                <span className={styles.legendText}>{item.label}</span>
                            </div>
                            <div className={styles.donutLegendRight}>
                                <strong className={styles.legendPct}>{item.pct}%</strong>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
