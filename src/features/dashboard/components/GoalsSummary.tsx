"use client";

import React from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/display/Card/Card';
import { Button } from '@/shared/ui/forms/Button/Button';
import { ProgressBar } from '@/shared/ui/display/ProgressBar/ProgressBar';
import { formatCurrency } from '@/shared/utils/format';
import { useGoals } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './GoalsSummary.module.css';

import type { Goal } from '@/shared/db/db';

export function GoalsSummary() {
    const { data: goals = [], isLoading } = useGoals();

    // Removed local formatCurrency in favor of global utility

    return (
        <Card>
            <div className={dashboardStyles.widgetHeader}>
                <h3 className={dashboardStyles.widgetTitle}>Metas</h3>
                <Link href="/es/metas" className={dashboardStyles.widgetLink}>Ver todas</Link>
            </div>
            {isLoading ? (
                <div className={dashboardStyles.loadingContainer}>
                    Cargando metas...
                </div>
            ) : goals.length === 0 ? (
                <div className={dashboardStyles.emptyContainer}>
                    No tienes metas registradas
                </div>
            ) : (
                <div className={styles.goalsListContainer}>
                    {goals.map((meta) => {
                         const pct = meta.total > 0 ? Math.round((meta.current / meta.total) * 100) : 0;
                         return (
                             <ProgressBar
                                 key={meta.id}
                                 percentage={pct}
                                 color={meta.color}
                                 height="0.4rem"
                                 label={meta.name}
                                 dotColor={meta.color}
                                 percentageLabel={`${pct}%`}
                                 bottomLeftLabel={formatCurrency(meta.current, 0)}
                                 bottomRightLabel={formatCurrency(meta.total, 0)}
                                 className={styles.metaProgressTrack}
                             />
                         );
                    })}
                </div>
            )}
            <Button variant="secondary" className={styles.newMetaBtn}>+ Nueva meta</Button>
        </Card>
    );
}
