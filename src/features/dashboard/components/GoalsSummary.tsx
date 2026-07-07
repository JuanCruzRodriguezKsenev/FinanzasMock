"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/Card/Card';
import { Button } from '@/shared/ui/Button/Button';
import { ProgressBar } from '@/shared/ui/ProgressBar/ProgressBar';
import dashboardStyles from '../styles/Dashboard.module.css';
import styles from './GoalsSummary.module.css';

interface Goal {
    id: string;
    name: string;
    current: number;
    total: number;
    color: string;
    tag: string;
    date: string;
}

export const GoalsSummary: React.FC = () => {
    const [goals, setGoals] = useState<Goal[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/goals')
            .then((res) => res.json())
            .then((data) => {
                setGoals(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading goals:", err);
                setLoading(false);
            });
    }, []);

    const formatCurrency = (val: number) => {
        return `$${val.toLocaleString('en-US')}`;
    };

    return (
        <Card>
            <div className={dashboardStyles.widgetHeader}>
                <h3 className={dashboardStyles.widgetTitle}>Metas</h3>
                <Link href="/es/metas" className={dashboardStyles.widgetLink}>Ver todas</Link>
            </div>
            {loading ? (
                <div style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)', fontSize: 'var(--fs-xs)' }}>
                    Cargando metas...
                </div>
            ) : goals.length === 0 ? (
                <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-light)', fontSize: 'var(--fs-xs)' }}>
                    No tienes metas registradas
                </div>
            ) : (
                goals.map((meta) => {
                    const pct = meta.total > 0 ? Math.round((meta.current / meta.total) * 100) : 0;
                    return (
                        <div key={meta.id} className={styles.metaBlock}>
                            <div className={styles.metaTopRow}>
                                <span className={styles.metaName}>{meta.name}</span>
                                <span className={styles.metaAmounts}>
                                    {formatCurrency(meta.current)} / {formatCurrency(meta.total)}
                                </span>
                            </div>
                            <div className={styles.metaPctRow}>
                                <span className={styles.metaPct}>{pct}%</span>
                            </div>
                            <ProgressBar 
                                percentage={pct} 
                                color={meta.color} 
                                className={styles.metaProgressTrack} 
                            />
                            <div className={styles.metaFooterRow}>
                                <span>{meta.tag}</span>
                                <span>{meta.date}</span>
                            </div>
                        </div>
                    );
                })
            )}
            <Button variant="secondary" className={styles.newMetaBtn}>+ Nueva meta</Button>
        </Card>
    );
};
