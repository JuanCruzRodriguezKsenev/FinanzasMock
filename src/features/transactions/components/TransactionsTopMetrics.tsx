import React from 'react';
import styles from '../styles/Transactions.module.css';

interface Transaction {
    id: string;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
}

interface TransactionsTopMetricsProps {
    transactions: Transaction[];
}

export const TransactionsTopMetrics: React.FC<TransactionsTopMetricsProps> = ({ transactions }) => {
    // Calcular métricas
    const ingresos = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const gastos = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const neto = ingresos - gastos;
    const count = transactions.length;

    const formatCurrency = (val: number) => {
        return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const metrics = [
        {
            label: "Total ingresos",
            value: formatCurrency(ingresos),
            valueClass: styles.success,
            trendClass: styles.up,
            trendText: "↑ 12.3%",
            compareText: "vs. mes anterior",
            iconBg: "var(--color-success-light)",
            icon: (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14M5 12l7 7 7-7"/>
                </svg>
            )
        },
        {
            label: "Total gastos",
            value: formatCurrency(gastos),
            valueClass: styles.danger,
            trendClass: styles.down,
            trendText: "↓ 4.7%",
            compareText: "vs. mes anterior",
            iconBg: "var(--color-danger-light)",
            icon: (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19V5M5 12l7-7 7 7"/>
                </svg>
            )
        },
        {
            label: "Neto",
            value: `${neto >= 0 ? '' : '-'}${formatCurrency(Math.abs(neto))}`,
            valueClass: neto >= 0 ? styles.success : styles.danger,
            trendClass: neto >= 0 ? styles.up : styles.down,
            trendText: neto >= 0 ? "↑ 20.8%" : "↓ 10.2%",
            compareText: "vs. mes anterior",
            iconBg: "var(--color-primary-light)",
            icon: (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0a52f5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="14" x="2" y="5" rx="2"/>
                    <line x1="2" x2="22" y1="10" y2="10"/>
                </svg>
            )
        },
        {
            label: "Transacciones",
            value: count.toString(),
            valueClass: "",
            trendClass: styles.up,
            trendText: "↑ 5",
            compareText: "este mes",
            iconBg: "var(--color-purple-light)",
            icon: (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="8" x2="21" y1="6" y2="6"/>
                    <line x1="8" x2="21" y1="12" y2="12"/>
                    <line x1="8" x2="21" y1="18" y2="18"/>
                    <line x1="3" x2="3.01" y1="6" y2="6"/>
                    <line x1="3" x2="3.01" y1="12" y2="12"/>
                    <line x1="3" x2="3.01" y1="18" y2="18"/>
                </svg>
            )
        }
    ];

    return (
        <div className={styles.transMetricsGrid}>
            {metrics.map((item, idx) => (
                <div key={idx} className={styles.transMetricItem}>
                    <div className={styles.transMetricTop}>
                        <span className={styles.transMetricLabel}>{item.label}</span>
                        <div className={styles.transMetricIcon} style={{ backgroundColor: item.iconBg }}>
                            {item.icon}
                        </div>
                    </div>
                    <div className={`${styles.transMetricValue} ${item.valueClass}`}>
                        {item.value}
                    </div>
                    <div className={`${styles.transMetricTrend} ${item.trendClass}`}>
                        {item.trendText} <span>{item.compareText}</span>
                    </div>
                </div>
            ))}
        </div>
    );
};

