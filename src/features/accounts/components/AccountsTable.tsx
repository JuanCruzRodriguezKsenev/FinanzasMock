import React from 'react';
import { AccountRow } from './AccountRow';
import styles from './Accounts.module.css';
import { Table } from '@/shared/ui/display/Table/Table';
import { BankLogo } from '@/shared/ui/display/BankLogo/BankLogo';
import tableStyles from '@/shared/ui/display/Table/Table.module.css';

export interface AccountData {
    id: string;
    name: string;
    number: string;
    type: string;
    typeVariant: 'primary' | 'success' | 'warning';
    institution: string;
    balance: number;
    currency: string;
    updatedAt: string;
    bankLogoBg: string;
    bankLogoContent: string;
}

interface AccountsTableProps {
    accounts: AccountData[];
    onAddAccountClick: () => void;
}

function getBankLogoContent(content: string) {
    return <BankLogo bank={content} size={18} />;
}

export function AccountsTable({ accounts, onAddAccountClick }: AccountsTableProps) {
    const headers = [
        'Cuenta',
        'Tipo',
        'Institución',
        'Saldo actual',
        'Moneda',
        'Última actualización',
        'Acciones'
    ];

    const tableData = [...accounts, { id: 'add-row-placeholder', isAddRow: true } as any];

    function renderRow(acc: any) {
        if (acc.isAddRow) {
            return (
                <tr key="add-account-row" className={styles.addRow} onClick={onAddAccountClick}>
                    <td className={tableStyles.td} colSpan={7}>
                        <div className={styles.addCell}>
                            <div className={styles.addIcon}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>
                            </div>
                            <div>
                                <div className={styles.addLabel}>Agregar cuenta</div>
                                <div className={styles.addSublabel}>Conecta nuevas cuentas para tener todo bajo control</div>
                            </div>
                        </div>
                    </td>
                </tr>
            );
        }

        const formattedBalance = acc.balance < 0
            ? `-$${Math.abs(acc.balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : `$${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        const balanceClass = acc.balance < 0 ? styles.balanceNegative : styles.balancePositive;

        return (
            <AccountRow
                key={acc.id}
                name={acc.name}
                number={acc.number}
                type={acc.type}
                typeVariant={acc.typeVariant}
                institution={acc.institution}
                balance={formattedBalance}
                balanceClass={balanceClass}
                currency={acc.currency}
                updatedAt={acc.updatedAt}
                bankLogoBg={acc.bankLogoBg}
                bankLogoContent={getBankLogoContent(acc.bankLogoContent)}
            />
        );
    };

    return (
        <Table
            headers={headers}
            data={tableData}
            renderRow={renderRow}
        />
    );
};

