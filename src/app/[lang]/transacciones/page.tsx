"use client";

import React, { useState, useEffect } from 'react';
import { Header } from '@/shared/ui/Header/Header';
import { TransactionsTopMetrics } from '@/features/transactions/components/TransactionsTopMetrics';
import { TransactionsControls } from '@/features/transactions/components/TransactionsControls';
import { TransactionsTable } from '@/features/transactions/components/TransactionsTable';
import { Modal } from '@/shared/ui/Modal/Modal';
import styles from '@/features/transactions/styles/Transactions.module.css';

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

interface Account {
    id: string;
    name: string;
    number: string;
    type: string;
}

const CATEGORY_MAPS: Record<string, { icon: string, bg: string, color: string, logoBg: string }> = {
    'Alimentación': { icon: '🛒', bg: '#fee2e2', color: '#f43f5e', logoBg: '#fee2e2' },
    'Ingresos': { icon: '💼', bg: '#d1fae5', color: '#10b981', logoBg: '#d1fae5' },
    'Entretenimiento': { icon: '🎬', bg: '#f3e8ff', color: '#8b5cf6', logoBg: '#141414' },
    'Transporte': { icon: '⛽', bg: '#fef3c7', color: '#f59e0b', logoBg: '#FFF200' },
    'Vivienda': { icon: '🏠', bg: '#eff6ff', color: '#3b82f6', logoBg: '#FF5A5F' },
    'Ahorro': { icon: '🏦', bg: '#e0f2fe', color: '#0369a1', logoBg: '#e0f2fe' },
    'Compras': { icon: '🛍️', bg: '#fef3c7', color: '#f59e0b', logoBg: '#1a1a1a' },
    'Otros': { icon: '💸', bg: '#e2e8f0', color: '#475569', logoBg: '#e2e8f0' }
};

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [loading, setLoading] = useState(true);

    // Filtros
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAccount, setSelectedAccount] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedType, setSelectedType] = useState('');

    // Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Campos del formulario
    const [desc, setDesc] = useState('');
    const [subDesc, setSubDesc] = useState('');
    const [type, setType] = useState<'income' | 'expense' | 'transfer'>('expense');
    const [amount, setAmount] = useState('');
    const [accountName, setAccountName] = useState('');
    const [categoryName, setCategoryName] = useState('Alimentación');
    const [paymentMethod, setPaymentMethod] = useState('Tarjeta de débito');

    const loadData = () => {
        setLoading(true);
        Promise.all([
            fetch('/api/transactions').then(res => res.json()),
            fetch('/api/accounts').then(res => res.json())
        ])
        .then(([txnsData, accsData]) => {
            setTransactions(txnsData);
            setAccounts(accsData);
            if (accsData.length > 0) {
                setAccountName(accsData[0].name);
            }
            setLoading(false);
        })
        .catch(err => {
            console.error("Error loading transactions page data:", err);
            setLoading(false);
        });
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            loadData();
        }, 0);
        return () => clearTimeout(timer);
    }, []);

    const handleClearFilters = () => {
        setSearchTerm('');
        setSelectedAccount('');
        setSelectedCategory('');
        setSelectedType('');
    };

    // Filtrar transacciones
    const filteredTxns = transactions.filter(t => {
        const matchesSearch = 
            t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
            t.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
            t.subDescription.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesAccount = !selectedAccount || t.account === selectedAccount;
        const matchesCategory = !selectedCategory || t.category === selectedCategory;
        const matchesType = !selectedType || t.type === selectedType;

        return matchesSearch && matchesAccount && matchesCategory && matchesType;
    });

    // Listas únicas para los selectores
    const accountsList = Array.from(new Set(transactions.map(t => t.account)));
    const categoriesList = Array.from(new Set(transactions.map(t => t.category)));

    // Enviar transacción
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!desc || !amount || Number(amount) <= 0) {
            setFormError('Por favor, ingresa una descripción y un monto válido.');
            return;
        }

        const selectedAccObj = accounts.find(a => a.name === accountName);
        const accountSub = selectedAccObj ? selectedAccObj.number : '•••• 0000';
        
        const catMap = CATEGORY_MAPS[categoryName] || CATEGORY_MAPS['Otros'];

        setSubmitting(true);
        setFormError('');

        try {
            const response = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    description: desc,
                    subDescription: subDesc,
                    account: accountName,
                    accountSub,
                    category: categoryName,
                    categoryIcon: catMap.icon,
                    categoryIconBg: catMap.bg,
                    categoryIconColor: catMap.color,
                    type,
                    amount: Number(amount),
                    paymentMethod,
                    paymentMethodSub: accountSub,
                    logoBg: catMap.logoBg
                })
            });

            if (!response.ok) {
                throw new Error("Failed to save transaction");
            }

            // Resetear formulario y cerrar modal
            setDesc('');
            setSubDesc('');
            setAmount('');
            setType('expense');
            setIsModalOpen(false);
            
            // Recargar datos para refrescar la UI en tiempo real
            loadData();
        } catch (error) {
            console.error("Submit transaction error:", error);
            setFormError('Ocurrió un error al registrar la transacción. Intenta nuevamente.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={styles.container}>
            <Header 
                greeting="Transacciones"
                subtitle="Consulta y gestiona todas tus transacciones en un solo lugar."
                actionLabel="Nueva transacción"
                onActionClick={() => setIsModalOpen(true)}
            />

            <TransactionsTopMetrics transactions={filteredTxns} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                <TransactionsControls 
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    selectedAccount={selectedAccount}
                    setSelectedAccount={setSelectedAccount}
                    selectedCategory={selectedCategory}
                    setSelectedCategory={setSelectedCategory}
                    selectedType={selectedType}
                    setSelectedType={setSelectedType}
                    accountsList={accountsList}
                    categoriesList={categoriesList}
                    onClear={handleClearFilters}
                />
                <TransactionsTable 
                    transactions={filteredTxns}
                    loading={loading}
                />
            </div>

            {/* Modal de Registro de Transacción */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nueva Transacción">
                {formError && (
                    <div style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.75rem', marginBottom: '1.25rem', color: '#f43f5e', fontSize: 'var(--fs-xs)', fontWeight: 600 }}>
                        {formError}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Tipo</label>
                            <select 
                                className={styles.formSelect}
                                value={type}
                                onChange={(e) => setType(e.target.value as 'income' | 'expense' | 'transfer')}
                            >
                                <option value="expense">Gasto (-)</option>
                                <option value="income">Ingreso (+)</option>
                                <option value="transfer">Transferencia</option>
                            </select>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Monto</label>
                            <input 
                                type="number" 
                                step="0.01"
                                placeholder="0.00"
                                className={styles.formInput}
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Descripción / Establecimiento</label>
                        <input 
                            type="text" 
                            placeholder="Ej. Supermercado, Netflix, Pago de nómina"
                            className={styles.formInput}
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Detalle / Sub-descripción</label>
                        <input 
                            type="text" 
                            placeholder="Ej. Compra de despensa, suscripción mensual"
                            className={styles.formInput}
                            value={subDesc}
                            onChange={(e) => setSubDesc(e.target.value)}
                        />
                    </div>

                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Cuenta</label>
                            <select 
                                className={styles.formSelect}
                                value={accountName}
                                onChange={(e) => setAccountName(e.target.value)}
                            >
                                {accounts.map(acc => (
                                    <option key={acc.id} value={acc.name}>{acc.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Categoría</label>
                            <select 
                                className={styles.formSelect}
                                value={categoryName}
                                onChange={(e) => setCategoryName(e.target.value)}
                            >
                                {Object.keys(CATEGORY_MAPS).map(catName => (
                                    <option key={catName} value={catName}>{catName}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Método de Pago</label>
                        <select 
                            className={styles.formSelect}
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                            <option value="Tarjeta de débito">Tarjeta de débito</option>
                            <option value="Tarjeta de crédito">Tarjeta de crédito</option>
                            <option value="Transferencia">Transferencia bancaria</option>
                            <option value="Efectivo">Efectivo</option>
                        </select>
                    </div>

                    <div className={styles.formActions}>
                        <button 
                            type="button" 
                            className={styles.modalCancelBtn} 
                            onClick={() => setIsModalOpen(false)}
                            disabled={submitting}
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            className={styles.modalSubmitBtn}
                            disabled={submitting}
                        >
                            {submitting ? 'Guardando...' : 'Registrar'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

