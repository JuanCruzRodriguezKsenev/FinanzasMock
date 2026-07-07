"use client";

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Card } from '@/shared/ui/display/Card/Card';
import { ListItem } from '@/shared/ui/display/ListItem/ListItem';
import { formatCurrency } from '@/shared/utils/format';
import { useBilling } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './UpcomingInvoices.module.css';

interface Invoice {
    id: string;
    client: string;
    date: string;
    due: string;
    status: string;
    amount: number;
}

export function UpcomingInvoices() {
    const { data, isLoading } = useBilling();
    const { lang } = useParams();

    const { invoices, totalPending } = useMemo(() => {
        const list = data?.invoices || [];
        // Filter non-paid invoices
        const pending = list.filter((inv: Invoice) => inv.status !== 'Pagada');
        const total = pending.reduce((sum: number, inv: Invoice) => sum + inv.amount, 0);
        
        return {
            invoices: list.slice(0, 3),
            totalPending: total
        };
    }, [data]);

    function getStatusStyles(status: string) {
        const lower = status.toLowerCase();
        if (lower === 'pagada') {
            return {
                bg: 'var(--color-success-light, rgba(16, 185, 129, 0.1))',
                color: 'var(--color-success, #10b981)',
                text: 'Pagada'
            };
        } else if (lower === 'vencida') {
            return {
                bg: 'var(--color-danger-light, rgba(244, 63, 94, 0.1))',
                color: 'var(--color-danger, #f43f5e)',
                text: 'Vencida'
            };
        }
        return {
            bg: 'var(--color-warning-light, rgba(245, 158, 11, 0.1))',
            color: 'var(--color-warning, #f59e0b)',
            text: 'Pendiente'
        };
    }

    return (
        <Card noPadding>
            <div className={`${dashboardStyles.widgetHeader} ${styles.widgetHeaderPadding}`}>
                <h3 className={dashboardStyles.widgetTitle}>Próximas facturas</h3>
                <Link href={`/${lang}/facturacion`} className={dashboardStyles.widgetLink}>Ver facturación</Link>
            </div>
            {isLoading ? (
                <div className={dashboardStyles.emptyContainer}>
                    Cargando facturas...
                </div>
            ) : invoices.length === 0 ? (
                <div className={dashboardStyles.emptyContainer}>
                    No tienes facturas pendientes.
                </div>
            ) : (
                <div className={styles.container}>
                    <div className={styles.pendingBlock}>
                        <span className={styles.pendingLabel}>Pendiente por cobrar</span>
                        <h4 className={styles.pendingAmount}>{formatCurrency(totalPending)}</h4>
                    </div>
                    <div className={styles.invoiceList}>
                        {invoices.map((inv) => {
                            const badge = getStatusStyles(inv.status);
                            return (
                                <ListItem
                                    key={inv.id}
                                    icon={
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                                            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                                            <polyline points="14 2 14 8 20 8"/>
                                        </svg>
                                    }
                                    iconBg="var(--border-subtle)"
                                    title={inv.client}
                                    subtitle={`Vence el ${inv.due} · ID: ${inv.id}`}
                                    rightContent={
                                        <div className={styles.invoiceRight}>
                                            <span className={styles.invoiceVal}>
                                                {formatCurrency(inv.amount)}
                                            </span>
                                            <span 
                                                className={styles.statusBadge}
                                                style={{ backgroundColor: badge.bg, color: badge.color }}
                                            >
                                                {badge.text}
                                            </span>
                                        </div>
                                    }
                                    className={styles.invoiceItem}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </Card>
    );
}
