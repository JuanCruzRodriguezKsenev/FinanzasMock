import React from 'react';
import styles from './Accounts.module.css';
import { Badge } from '@/shared/ui/display/Badge/Badge';
import tableStyles from '@/shared/ui/display/Table/Table.module.css';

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

export function AccountRow({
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
}: AccountRowProps) {
    return (
        <tr className={tableStyles.tr}>
            <td className={tableStyles.td}>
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
            <td className={tableStyles.td}>
                <Badge variant={typeVariant}>{type}</Badge>
            </td>
            <td className={tableStyles.td}>{institution}</td>
            <td className={tableStyles.td}><span className={balanceClass}>{balance}</span></td>
            <td className={tableStyles.td}>{currency}</td>
            <td className={`${tableStyles.td} ${styles.updatedAtCell}`}>{updatedAt}</td>
            <td className={tableStyles.td}><button className={styles.dotsBtn}>•••</button></td>
        </tr>
    );
}
