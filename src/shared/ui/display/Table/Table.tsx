"use client";

import React from 'react';
import styles from './Table.module.css';

export interface TableColumn<T = Record<string, unknown>> {
    key: string;
    header: string;
    align?: 'left' | 'center' | 'right';
    render?: (val: unknown, row: T) => React.ReactNode;
}

export interface TableProps<T = Record<string, unknown>> {
    columns?: TableColumn<T>[];
    headers?: string[];
    data: T[];
    emptyMessage?: string;
    renderRow?: (item: T, index: number) => React.ReactNode;
    className?: string;
    footer?: React.ReactNode;
    hideHeaders?: boolean;
}

export function Table<T extends object>({
    columns,
    headers,
    data,
    emptyMessage = 'No hay datos disponibles',
    renderRow,
    className = '',
    footer,
    hideHeaders = false
}: TableProps<T>) {
    // If using headers and renderRow
    if (headers && renderRow) {
        return (
            <div className={`${styles.tableContainer} ${className}`}>
                <table className={styles.table}>
                    {!hideHeaders && (
                        <thead>
                            <tr className={styles.trHead}>
                                {headers.map((h, i) => (
                                    <th key={i} className={styles.th}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                    )}
                    <tbody>
                        {data.length === 0 ? (
                            <tr>
                                <td colSpan={headers.length} className={styles.emptyCell}>
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            data.map((item, index) => renderRow(item, index))
                        )}
                    </tbody>
                </table>
                {footer && <div className={styles.footer}>{footer}</div>}
            </div>
        );
    }

    // Default to columns interface
    return (
        <div className={`${styles.tableContainer} ${className}`}>
            <table className={styles.table}>
                {!hideHeaders && (
                    <thead>
                        <tr className={styles.trHead}>
                            {columns?.map((col) => {
                                const alignClass = col.align ? styles[`align-${col.align}`] : '';
                                return (
                                    <th 
                                        key={col.key} 
                                        className={`${styles.th} ${alignClass}`}
                                    >
                                        {col.header}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                )}
                <tbody>
                    {data.length === 0 ? (
                        <tr>
                            <td colSpan={columns?.length || 1} className={styles.emptyCell}>
                                {emptyMessage}
                            </td>
                        </tr>
                    ) : (
                        data.map((row, rowIndex) => (
                            <tr key={rowIndex} className={styles.tr}>
                                {columns?.map((col) => {
                                    const val = (row as Record<string, unknown>)[col.key];
                                    const alignClass = col.align ? styles[`align-${col.align}`] : '';
                                    return (
                                        <td 
                                            key={col.key} 
                                            className={`${styles.td} ${alignClass}`}
                                        >
                                            {col.render ? col.render(val, row) : (val as React.ReactNode)}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
            {footer && <div className={styles.footer}>{footer}</div>}
        </div>
    );
}
