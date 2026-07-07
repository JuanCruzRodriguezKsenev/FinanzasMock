"use client";

import React from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/display/Card/Card';
import { Table } from '@/shared/ui/display/Table/Table';
import { ListItem } from '@/shared/ui/display/ListItem/ListItem';
import { formatCurrency } from '@/shared/utils/format';
import { useAccounts } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './AccountBalancesWidget.module.css';
import { BankLogo } from '@/shared/ui/display/BankLogo/BankLogo';

import type { Account } from '@/shared/db/db';

export function AccountBalancesWidget() {
    const { data: accounts = [], isLoading } = useAccounts();

    // Removed local formatCurrency in favor of global utility

    return (
        <Card noPadding>
            <div className={`${dashboardStyles.widgetHeader} ${styles.widgetHeaderPadding}`}>
                <h3 className={dashboardStyles.widgetTitle}>Saldos de cuentas</h3>
                <Link href="/es/cuentas" className={dashboardStyles.widgetLink}>Ver todas</Link>
            </div>
            {isLoading ? (
                <div className={styles.loadingState}>
                    Cargando cuentas...
                </div>
            ) : (
                <Table
                    data={accounts}
                    hideHeaders
                    headers={['Detalles']}
                    emptyMessage="No hay cuentas registradas."
                    className={styles.dashboardTable}
                    renderRow={(acc: Account) => (
                        <tr key={acc.id} className={styles.listTableRow}>
                            <td className={styles.tableCellReset}>
                                <ListItem
                                    icon={<BankLogo bank={acc.bankLogoContent} size={18} />}
                                    iconBg={acc.bankLogoBg}
                                    iconColor="var(--text-main)"
                                    title={acc.name}
                                    subtitle={`${acc.institution} · ${acc.number}`}
                                    rightContent={
                                        <span 
                                            className={styles.txnAmount} 
                                            style={{ color: acc.balance < 0 ? 'var(--color-danger)' : 'var(--text-main)' }}
                                        >
                                            {`${formatCurrency(acc.balance)} ${acc.currency}`}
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
