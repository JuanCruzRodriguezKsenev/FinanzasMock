"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/Card/Card';
import dashboardStyles from '../styles/Dashboard.module.css';
import styles from './AccountBalancesWidget.module.css';

interface Account {
    id: string;
    name: string;
    number: string;
    type: string;
    institution: string;
    balance: number;
    currency: string;
    bankLogoBg: string;
    bankLogoContent: string;
}

export const AccountBalancesWidget: React.FC = () => {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/accounts')
            .then((res) => res.json())
            .then((data) => {
                setAccounts(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading accounts:", err);
                setLoading(false);
            });
    }, []);

    const formatCurrency = (val: number, currency: string) => {
        return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
    };

    return (
        <Card noPadding>
            <div className={`${dashboardStyles.widgetHeader} ${styles.widgetHeaderPadding}`}>
                <h3 className={dashboardStyles.widgetTitle}>Saldos de cuentas</h3>
                <Link href="/es/cuentas" className={dashboardStyles.widgetLink}>Ver todas</Link>
            </div>
            {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)', fontSize: 'var(--fs-xs)' }}>
                    Cargando cuentas...
                </div>
            ) : accounts.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)', fontSize: 'var(--fs-xs)' }}>
                    No hay cuentas registradas.
                </div>
            ) : (
                <table className={styles.listTable}>
                    <tbody>
                        {accounts.map((acc) => (
                            <tr key={acc.id} className={styles.listTableRow}>
                                <td className={`${styles.listTableCell} ${styles.txnIconCell}`}>
                                    <div 
                                        className={`${styles.txnIconCircle} ${styles.bankLogoStatic}`} 
                                        style={{ 
                                            background: acc.bankLogoBg
                                        }}
                                    >
                                        {acc.bankLogoContent}
                                    </div>
                                </td>
                                <td className={styles.listTableCell}>
                                    <div className={styles.txnName}>{acc.name}</div>
                                    <div className={styles.txnMeta}>{acc.institution} · {acc.number}</div>
                                </td>
                                <td className={`${styles.listTableCell} ${styles.txnAmountCell}`}>
                                    <span className={styles.txnAmount} style={{ color: 'var(--text-main)' }}>
                                        {formatCurrency(acc.balance, acc.currency)}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </Card>
    );
};
