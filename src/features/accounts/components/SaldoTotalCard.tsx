import React from 'react';
import styles from '../styles/Accounts.module.css';

interface SaldoTotalCardProps {
    saldoTotal: number;
    saldoTrend: number[];
}

export const SaldoTotalCard: React.FC<SaldoTotalCardProps> = ({ saldoTotal, saldoTrend = [] }) => {
    // Generate Sparkline Path dynamically
    const generateSparklinePath = (points: number[]) => {
        if (!points || points.length < 2) return "M0,30 L160,30";
        const min = Math.min(...points);
        const max = Math.max(...points);
        const range = max - min === 0 ? 1 : max - min;
        
        return points.map((p, i) => {
            const x = (i / (points.length - 1)) * 160;
            // Map value to SVG y-coordinate (y=0 is top, y=40 is bottom)
            // Leave 5px padding top/bottom
            const y = 35 - ((p - min) / range) * 30;
            return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ');
    };

    const pathD = generateSparklinePath(saldoTrend);

    // Calculate percentage change
    let trendPct = 0;
    if (saldoTrend && saldoTrend.length >= 2) {
        const last = saldoTrend[saldoTrend.length - 1];
        const prev = saldoTrend[saldoTrend.length - 2];
        if (prev !== 0) {
            trendPct = ((last - prev) / Math.abs(prev)) * 100;
        }
    }

    const isTrendUp = trendPct >= 0;
    const trendText = `${isTrendUp ? '↑' : '↓'} ${Math.abs(trendPct).toFixed(1)}%`;

    const formattedSaldo = saldoTotal < 0 
        ? `-$${Math.abs(saldoTotal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
        : `$${saldoTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return (
        <div className={styles.saldoCard}>
            <div className={styles.saldoContent}>
                <div className={styles.saldoHeader}>
                    <span className={styles.saldoLabel}>Saldo total</span>
                    <span className={styles.icon} style={{color: 'rgba(255,255,255,0.7)'}}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </span>
                </div>
                <div className={styles.saldoValue}>{formattedSaldo}</div>
                <div className={styles.saldoTrend}>
                    <span className={styles.saldoTrendHighlight}>{trendText}</span> vs. anterior
                </div>
            </div>
            {/* Dynamic sparkline */}
            <svg className={styles.saldoSparkline} viewBox="0 0 160 40" preserveAspectRatio="none">
                <path d={pathD} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
        </div>
    );
};
