import React from 'react';
import { AccountRow } from './AccountRow';
import styles from '../styles/Accounts.module.css';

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

const getBankLogoContent = (content: string) => {
    switch (content) {
        case 'BBVA':
            return <span style={{color:'white', fontSize:'10px', fontWeight:800}}>BBVA</span>;
        case 'SANT':
            return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>;
        case 'BANO':
            return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/></svg>;
        case 'TC_B':
            return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>;
        case 'TC_S':
            return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/></svg>;
        case 'GBM+':
            return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>;
        case 'GBM_U':
            return <span style={{color:'white', fontSize:'10px', fontWeight:800}}>GBM</span>;
        default:
            return <span style={{color:'white', fontSize:'10px', fontWeight:800}}>{content.substring(0, 4).toUpperCase()}</span>;
    }
};

export const AccountsTable: React.FC<AccountsTableProps> = ({ accounts, onAddAccountClick }) => {
    return (
        <div className={styles.tableContainer}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th className={styles.tableHeader}>Cuenta</th>
                        <th className={styles.tableHeader}>Tipo</th>
                        <th className={styles.tableHeader}>Institución</th>
                        <th className={styles.tableHeader}>Saldo actual</th>
                        <th className={styles.tableHeader}>Moneda</th>
                        <th className={styles.tableHeader}>Última actualización</th>
                        <th className={styles.tableHeader}>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {accounts.map((acc) => {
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
                    })}
                    
                    {/* Add Account Row */}
                    <tr className={styles.addRow} onClick={onAddAccountClick} style={{ cursor: 'pointer' }}>
                        <td className={styles.tableCell} colSpan={7}>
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
                </tbody>
            </table>
        </div>
    );
};
