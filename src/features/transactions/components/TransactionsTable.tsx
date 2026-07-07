import React, { useState } from 'react';
import { Table, TableColumn } from '@/shared/ui/display/Table/Table';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import { formatCurrency } from '@/shared/utils/format';
import styles from './Transactions.module.css';

import type { Transaction } from '@/shared/db/db';

interface TransactionsTableProps {
    transactions: Transaction[];
    loading: boolean;
}

function getBrandLogo(description: string, categoryIcon: string) {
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
    return <span className={styles.defaultLogoIcon}>{categoryIcon}</span>;
}

export function TransactionsTable({ transactions, loading }: TransactionsTableProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    if (loading) {
        return (
            <div className={`${styles.tableBlockWrapper} ${styles.tableMessageState}`}>
                Cargando transacciones...
            </div>
        );
    }

    if (transactions.length === 0) {
        return (
            <div className={`${styles.tableBlockWrapper} ${styles.tableMessageState}`}>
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

    // Removed local formatCurrency in favor of global utility

    const columns: TableColumn<Transaction>[] = [
        {
            key: 'date',
            header: 'Fecha',
            render: (val, row) => <span className={styles.dateCell}>{row.date}</span>
        },
        {
            key: 'description',
            header: 'Descripción',
            render: (val, row) => {
                const desc = row.description.toLowerCase();
                const isBrandLogo = desc.includes('netflix') || desc.includes('shell') || desc.includes('spotify') || desc.includes('airbnb') || desc.includes('amazon');
                return (
                    <div className={styles.txnCell}>
                        <div
                            className={styles.txnLogoCircle}
                            style={{
                                backgroundColor: row.logoBg,
                                padding: isBrandLogo ? '0' : undefined
                            }}
                        >
                            {getBrandLogo(row.description, row.categoryIcon)}
                        </div>
                        <div>
                            <div className={styles.txnName}>{row.description}</div>
                            <div className={styles.txnSub}>{row.subDescription}</div>
                        </div>
                    </div>
                );
            }
        },
        {
            key: 'account',
            header: 'Cuenta',
            render: (val, row) => (
                <div>
                    <div className={styles.txnName}>{row.account}</div>
                    <div className={styles.txnSub}>{row.accountSub}</div>
                </div>
            )
        },
        {
            key: 'category',
            header: 'Categoría',
            render: (val, row) => (
                <div className={styles.catCell}>
                    <div
                        className={styles.catIcon}
                        style={{
                            backgroundColor: row.categoryIconBg,
                            color: row.categoryIconColor
                        }}
                    >
                        {row.categoryIcon}
                    </div>
                    {row.category}
                </div>
            )
        },
        {
            key: 'type',
            header: 'Tipo',
            render: (val, row) => {
                let badgeClass = styles.typeBadge;
                if (row.type === 'income') {
                    badgeClass += ` ${styles.income}`;
                } else if (row.type === 'expense') {
                    badgeClass += ` ${styles.expense}`;
                } else if (row.type === 'transfer') {
                    badgeClass += ` ${styles.transfer}`;
                }
                return <span className={badgeClass}>{row.typeLabel}</span>;
            }
        },
        {
            key: 'amount',
            header: 'Monto',
            render: (val, row) => {
                const isIncome = row.type === 'income';
                let amountClass = styles.amount;
                if (row.type === 'income') {
                    amountClass += ` ${styles.plus}`;
                } else if (row.type === 'expense') {
                    amountClass += ` ${styles.minus}`;
                }
                return (
                    <span className={amountClass}>
                        {isIncome ? '+' : '-'}{formatCurrency(Math.abs(row.amount))}
                    </span>
                );
            }
        },
        {
            key: 'paymentMethod',
            header: 'Método de pago',
            render: (val, row) => (
                <div>
                    <div className={styles.txnName}>{row.paymentMethod}</div>
                    {row.paymentMethodSub && (
                        <div className={styles.txnSub}>{row.paymentMethodSub}</div>
                    )}
                </div>
            )
        },
        {
            key: 'actions',
            header: 'Acciones',
            render: () => <button className={styles.dotsBtn} type="button">•••</button>
        }
    ];

    return (
        <div className={styles.tableBlockWrapper}>
            <Table 
                columns={columns}
                data={currentItems}
                emptyMessage="No se encontraron transacciones."
            />

            {/* Paginador */}
            {totalPages > 1 && (
                <div className={styles.paginationFooter}>
                    <span className={styles.paginationInfo}>
                        Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, totalItems)} de {totalItems} transacciones
                    </span>
                    <div className={styles.paginationControls}>
                        <button
                            type="button"
                            className={`${styles.pageBtn} ${currentPage === 1 ? styles.disabled : ''}`}
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            <Icon name="chevron-left" size={12} strokeWidth={2.5} />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                type="button"
                                className={`${styles.pageBtn} ${page === currentPage ? styles.active : ''}`}
                                onClick={() => setCurrentPage(page)}
                            >
                                {page}
                            </button>
                        ))}
                        <button
                            type="button"
                            className={`${styles.pageBtn} ${currentPage === totalPages ? styles.disabled : ''}`}
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                        >
                            <Icon name="chevron-right" size={12} strokeWidth={2.5} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

