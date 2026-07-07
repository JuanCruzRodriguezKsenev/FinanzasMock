"use client";

import React from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/display/Card/Card';
import { Table } from '@/shared/ui/display/Table/Table';
import { ListItem } from '@/shared/ui/display/ListItem/ListItem';
import { formatCurrency as formatCurrencyGlobal } from '@/shared/utils/format';
import { useTransactions } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './RecentTransactions.module.css';

import type { Transaction } from '@/shared/db/db';

function getCategoryIcon(category: string) {
    const cat = category.toLowerCase();
    switch (cat) {
        case 'alimentación':
            return (
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z M3 6h18 M16 10a4 4 0 0 1-8 0"/>
            );
        case 'ingresos':
            return (
                <rect x="2" y="7" width="20" height="14" rx="2" />
            );
        case 'entretenimiento':
            return (
                <path d="M7 3h3l4 9.5V3h3v18h-3l-4-9.5V21H7V3z"/>
            );
        case 'transporte':
            return (
                <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2 M7 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M17 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>
            );
        case 'vivienda':
            return (
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10"/>
            );
        case 'ahorro':
        case 'ahorros':
            return (
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2z M12 7v10 M9 10h6 M9 14h6"/>
            );
        default:
            return (
                <circle cx="12" cy="12" r="10" />
            );
    }
}

export function RecentTransactions() {
    const { data: txns = [], isLoading } = useTransactions(5);

    function formatCurrency(txn: Transaction) {
        const isIncome = txn.type === 'income';
        const sign = isIncome ? '+' : '-';
        return `${sign}${formatCurrencyGlobal(Math.abs(txn.amount))}`;
    }

    return (
        <Card noPadding>
            <div className={`${dashboardStyles.widgetHeader} ${styles.widgetHeaderPadding}`}>
                <h3 className={dashboardStyles.widgetTitle}>Transacciones recientes</h3>
                <Link href="/es/transacciones" className={dashboardStyles.widgetLink}>Ver todas</Link>
            </div>
            {isLoading ? (
                <div className={dashboardStyles.emptyContainer}>
                    Cargando transacciones...
                </div>
            ) : (
                <Table
                    data={txns}
                    hideHeaders
                    headers={['Detalles']}
                    emptyMessage="No hay transacciones registradas."
                    className={styles.dashboardTable}
                    renderRow={(t: Transaction) => (
                        <tr key={t.id} className={styles.listTableRow}>
                            <td className={styles.tableCellReset}>
                                <ListItem
                                    icon={
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={t.categoryIconColor} strokeWidth="2">
                                            {getCategoryIcon(t.category)}
                                        </svg>
                                    }
                                    iconBg={t.categoryIconBg}
                                    title={t.description}
                                    subtitle={`${t.date} · ${t.category}`}
                                    rightContent={
                                        <span className={`${styles.txnAmount} ${t.type === 'income' ? styles.amountPlus : styles.amountMinus}`}>
                                            {formatCurrency(t)}
                                        </span>
                                    }
                                />
                            </td>
                        </tr>
                    )}
                />
            )}
        </Card>
    );
}
