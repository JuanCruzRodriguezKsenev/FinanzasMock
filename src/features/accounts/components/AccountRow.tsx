import React from 'react';
import styles from '../styles/Accounts.module.css';
import { Badge } from '@/shared/ui/Badge/Badge';

interface AccountRowProps {
    name: string;
    number: string;
    type: string;
    typeVariant: 'primary' | 'success' | 'danger' | 'warning' | 'neutral';
    institution: string;
    balance: string;
    balanceClass: string;
    currency: string;
    updatedAt: string;
    bankLogoBg: string;
    bankLogoContent: React.ReactNode;
}

export const AccountRow: React.FC<AccountRowProps> = ({
    name,
    number,
    type,
    typeVariant,
    institution,
    balance,
    balanceClass,
    currency,
    updatedAt,
    bankLogoBg,
    bankLogoContent
}) => {
    return (
        <tr className={styles.tableRow}>
            <td className={styles.tableCell}>
                <div className={styles.accountCell}>
                    <div className={styles.bankLogo} style={{backgroundColor: bankLogoBg}}>
                        {bankLogoContent}
                    </div>
                    <div className={styles.accountInfo}>
                        <span className={styles.accountName}>{name}</span>
                        <span className={styles.accountNumber}>{number}</span>
                    </div>
                </div>
            </td>
            <td className={styles.tableCell}>
                <Badge variant={typeVariant}>{type}</Badge>
            </td>
            <td className={styles.tableCell}>{institution}</td>
            <td className={styles.tableCell}><span className={balanceClass}>{balance}</span></td>
            <td className={styles.tableCell}>{currency}</td>
            <td className={styles.tableCell} style={{color: 'var(--text-muted)', fontSize: '0.75rem'}}>{updatedAt}</td>
            <td className={styles.tableCell}><button className={styles.dotsBtn}>•••</button></td>
        </tr>
    );
};
