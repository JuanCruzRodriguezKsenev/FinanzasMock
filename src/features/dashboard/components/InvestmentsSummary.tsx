"use client";

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/display/Card/Card';
import { ListItem } from '@/shared/ui/display/ListItem/ListItem';
import { formatCurrency } from '@/shared/utils/format';
import { useInvestments } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './InvestmentsSummary.module.css';

interface InvestmentAsset {
    name: string;
    ticker: string;
    type: string;
    currentValue: number;
    performance: number | null;
    logoBg: string;
}

export function InvestmentsSummary() {
    const { data, isLoading } = useInvestments();

    const { assets, totalValue } = useMemo(() => {
        const items = data?.items || [];
        const total = items.reduce((sum: number, item: InvestmentAsset) => sum + item.currentValue, 0);
        
        // Sort assets by highest value
        const sorted = [...items].sort((a, b) => b.currentValue - a.currentValue);
        
        return {
            assets: sorted.slice(0, 3), // Top 3 assets
            totalValue: total
        };
    }, [data]);

    return (
        <Card noPadding>
            <div className={`${dashboardStyles.widgetHeader} ${styles.widgetHeaderPadding}`}>
                <h3 className={dashboardStyles.widgetTitle}>Inversiones</h3>
                <Link href="/es/inversiones" className={dashboardStyles.widgetLink}>Ver panel</Link>
            </div>
            {isLoading ? (
                <div className={dashboardStyles.emptyContainer}>
                    Cargando inversiones...
                </div>
            ) : assets.length === 0 ? (
                <div className={dashboardStyles.emptyContainer}>
                    No tienes activos de inversión registrados.
                </div>
            ) : (
                <div className={styles.container}>
                    <div className={styles.valueBlock}>
                        <span className={styles.valueLabel}>Valor total de cartera</span>
                        <h4 className={styles.valueAmount}>{formatCurrency(totalValue)}</h4>
                    </div>
                    <div className={styles.assetsList}>
                        {assets.map((asset, idx) => {
                            const isPositive = asset.performance !== null ? asset.performance >= 0 : true;
                            const performanceFormatted = asset.performance !== null
                                ? `${isPositive ? '+' : ''}${asset.performance.toFixed(2)}%`
                                : '—';
                            const perfColor = asset.performance !== null
                                ? (isPositive ? 'var(--color-success)' : 'var(--color-danger)')
                                : 'var(--text-muted)';

                            return (
                                <ListItem
                                    key={asset.ticker || idx}
                                    icon={
                                        <span className={styles.assetTicker}>
                                            {asset.ticker}
                                        </span>
                                    }
                                    iconBg={asset.logoBg || 'var(--border-card)'}
                                    iconColor="white"
                                    title={asset.name}
                                    subtitle={asset.type}
                                    rightContent={
                                        <div className={styles.assetRight}>
                                            <span className={styles.assetVal}>
                                                {formatCurrency(asset.currentValue, 0)}
                                            </span>
                                            <span 
                                                className={styles.assetPerf}
                                                style={{ color: perfColor }}
                                            >
                                                {performanceFormatted}
                                            </span>
                                        </div>
                                    }
                                    className={styles.assetItem}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </Card>
    );
}
