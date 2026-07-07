import React, { useState } from 'react';
import styles from '../styles/Transactions.module.css';

interface Transaction {
    id: string;
    date: string;
    description: string;
    subDescription: string;
    account: string;
    accountSub: string;
    category: string;
    categoryIcon: string;
    categoryIconBg: string;
    categoryIconColor: string;
    type: 'income' | 'expense' | 'transfer';
    typeLabel: string;
    amount: number;
    paymentMethod: string;
    paymentMethodSub?: string;
    logoBg: string;
}

interface TransactionsTableProps {
    transactions: Transaction[];
    loading: boolean;
}

const getBrandLogo = (description: string, categoryIcon: string) => {
    const desc = description.toLowerCase();
    if (desc.includes('netflix')) {
        return (
            <svg width="28" height="28" viewBox="0 0 24 24" style={{ display: 'block' }}>
                <rect width="24" height="24" fill="#141414"/>
                <path d="M7 3h3l4 9.5V3h3v18h-3l-4-9.5V21H7V3z" fill="#E50914"/>
            </svg>
        );
    }
    if (desc.includes('shell')) {
        return (
            <svg width="28" height="28" viewBox="0 0 28 28" style={{ display: 'block' }}>
                <circle cx="14" cy="14" r="14" fill="#FFF200"/>
                <path d="M14 5C8 5 5 10 5 14C5 19 9 23 14 23C19 23 23 19 23 14C23 10 20 5 14 5Z" fill="#DD1D21"/>
                <path d="M14 7L16 12L21 12L17 15.5L18.5 21L14 17.5L9.5 21L11 15.5L7 12L12 12Z" fill="#FFF200"/>
            </svg>
        );
    }
    if (desc.includes('spotify')) {
        return (
            <svg width="28" height="28" viewBox="0 0 28 28" style={{ display: 'block' }}>
                <circle cx="14" cy="14" r="14" fill="#1DB954"/>
                <path d="M9 18.5c3.5-1.5 7.5-1.5 10 0" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M7.5 15c4.5-2 9.5-2 13 0" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M6 11.5c5.5-2.5 11.5-2.5 16 0" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
        );
    }
    if (desc.includes('airbnb')) {
        return (
            <svg width="28" height="28" viewBox="0 0 28 28" style={{ display: 'block' }}>
                <circle cx="14" cy="14" r="14" fill="#FF5A5F"/>
                <path d="M14 8C11.2 8 9 10.2 9 13c0 4 5 9 5 9s5-5 5-9c0-2.8-2.2-5-5-5zm0 6.5c-0.8 0-1.5-0.7-1.5-1.5s0.7-1.5 1.5-1.5 1.5 0.7 1.5 1.5-0.7 1.5-1.5 1.5z" fill="white"/>
            </svg>
        );
    }
    if (desc.includes('amazon')) {
        return (
            <svg width="28" height="28" viewBox="0 0 28 28" style={{ display: 'block' }}>
                <circle cx="14" cy="14" r="14" fill="#232F3E"/>
                <path d="M8 14h12M14 9l5 5-5 5" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
        );
    }
    return <span style={{ fontSize: '16px', lineHeight: '28px' }}>{categoryIcon}</span>;
};

export const TransactionsTable: React.FC<TransactionsTableProps> = ({ transactions, loading }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    if (loading) {
        return (
            <div className={styles.tableBlockWrapper} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>
                Cargando transacciones...
            </div>
        );
    }

    if (transactions.length === 0) {
        return (
            <div className={styles.tableBlockWrapper} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>
                No se encontraron transacciones.
            </div>
        );
    }

    // Paginación
    const totalItems = transactions.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = transactions.slice(indexOfFirstItem, indexOfLastItem);

    const formatCurrency = (val: number) => {
        return `$${Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    return (
        <div className={styles.tableBlockWrapper}>
            <table className={styles.transactionsDataTable}>
                <thead>
                    <tr>
                        <th>
                            Fecha
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ verticalAlign: 'middle', marginLeft: '3px' }}>
                                <polyline points="8 9 12 5 16 9"/>
                                <polyline points="16 15 12 19 8 15"/>
                            </svg>
                        </th>
                        <th>Descripción</th>
                        <th>Cuenta</th>
                        <th>Categoría</th>
                        <th>Tipo</th>
                        <th>Monto</th>
                        <th>Método de pago</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {currentItems.map((txn) => {
                        const desc = txn.description.toLowerCase();
                        const isBrandLogo = desc.includes('netflix') || desc.includes('shell') || desc.includes('spotify') || desc.includes('airbnb') || desc.includes('amazon');
                        const isIncome = txn.type === 'income';

                        // Determinar color de monto
                        let amountClass = styles.amount;
                        if (txn.type === 'income') {
                            amountClass += ` ${styles.plus}`;
                        } else if (txn.type === 'expense') {
                            amountClass += ` ${styles.minus}`;
                        }

                        // Determinar color del badge de tipo
                        let badgeClass = styles.typeBadge;
                        if (txn.type === 'income') {
                            badgeClass += ` ${styles.income}`;
                        } else if (txn.type === 'expense') {
                            badgeClass += ` ${styles.expense}`;
                        } else if (txn.type === 'transfer') {
                            badgeClass += ` ${styles.transfer}`;
                        }

                        return (
                            <tr key={txn.id}>
                                <td className={styles.dateCell}>{txn.date}</td>
                                <td>
                                    <div className={styles.txnCell}>
                                        <div 
                                            className={styles.txnLogoCircle} 
                                            style={{ 
                                                backgroundColor: txn.logoBg,
                                                padding: isBrandLogo ? '0' : undefined 
                                            }}
                                        >
                                            {getBrandLogo(txn.description, txn.categoryIcon)}
                                        </div>
                                        <div>
                                            <div className={styles.txnName}>{txn.description}</div>
                                            <div className={styles.txnSub}>{txn.subDescription}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div className={styles.txnName}>{txn.account}</div>
                                    <div className={styles.txnSub}>{txn.accountSub}</div>
                                </td>
                                <td>
                                    <div className={styles.catCell}>
                                        <div 
                                            className={styles.catIcon} 
                                            style={{ 
                                                backgroundColor: txn.categoryIconBg, 
                                                color: txn.categoryIconColor 
                                            }}
                                        >
                                            {txn.categoryIcon}
                                        </div>
                                        {txn.category}
                                    </div>
                                </td>
                                <td>
                                    <span className={badgeClass}>{txn.typeLabel}</span>
                                </td>
                                <td>
                                    <span className={amountClass}>
                                        {isIncome ? '+' : '-'}{formatCurrency(txn.amount)}
                                    </span>
                                </td>
                                <td>
                                    <div className={styles.txnName}>{txn.paymentMethod}</div>
                                    {txn.paymentMethodSub && (
                                        <div className={styles.txnSub}>{txn.paymentMethodSub}</div>
                                    )}
                                </td>
                                <td>
                                    <button className={styles.dotsBtn}>•••</button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            {/* Paginador */}
            <div className={styles.paginationFooter}>
                <span className={styles.paginationInfo}>
                    Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, totalItems)} de {totalItems} transacciones
                </span>
                {totalPages > 1 && (
                    <div className={styles.paginationControls}>
                        <button 
                            className={`${styles.pageBtn} ${currentPage === 1 ? styles.disabled : ''}`}
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <polyline points="15 18 9 12 15 6"/>
                            </svg>
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button 
                                key={page} 
                                className={`${styles.pageBtn} ${currentPage === page ? styles.active : ''}`}
                                onClick={() => setCurrentPage(page)}
                            >
                                {page}
                            </button>
                        ))}
                        <button 
                            className={`${styles.pageBtn} ${currentPage === totalPages ? styles.disabled : ''}`}
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                        >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <polyline points="9 18 15 12 9 6"/>
                            </svg>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

