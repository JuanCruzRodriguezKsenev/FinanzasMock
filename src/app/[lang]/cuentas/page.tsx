"use client";

import React, { useState, useEffect } from 'react';
import { Header } from '@/shared/ui/Header/Header';
import { AccountsTopMetrics } from '@/features/accounts/components/AccountsTopMetrics';
import { AccountsControls } from '@/features/accounts/components/AccountsControls';
import { AccountsTable } from '@/features/accounts/components/AccountsTable';
import { Modal } from '@/shared/ui/Modal/Modal';
import styles from '@/features/accounts/styles/Accounts.module.css';

interface Account {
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

export default function AccountsPage() {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [saldoTrend, setSaldoTrend] = useState<number[]>([100, 100]);
        // Filter states
    const [activeTab, setActiveTab] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Form fields
    const [name, setName] = useState('');
    const [institution, setInstitution] = useState('');
    const [type, setType] = useState('Cuenta bancaria');
    const [number, setNumber] = useState('');
    const [balance, setBalance] = useState('');
    const [currency, setCurrency] = useState('MXN');

    const loadData = () => {
        Promise.all([
            fetch('/api/accounts').then(res => res.json()),
            fetch('/api/metrics').then(res => res.json())
        ])
        .then(([accsData, metricsData]) => {
            setAccounts(accsData);
            if (metricsData && metricsData.saldoTrend) {
                setSaldoTrend(metricsData.saldoTrend);
            }
        })
        .catch(err => {
            console.error("Error loading accounts data:", err);
        });
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            loadData();
        }, 0);
        return () => clearTimeout(timer);
    }, []);

    // Filter accounts
    const filteredAccounts = accounts.filter(acc => {
        // Search term match
        const matchesSearch = 
            acc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            acc.institution.toLowerCase().includes(searchTerm.toLowerCase()) || 
            acc.number.toLowerCase().includes(searchTerm.toLowerCase());

        // Tab match
        let matchesTab = true;
        if (activeTab === 'Cuenta bancaria') {
            matchesTab = acc.type === 'Cuenta bancaria';
        } else if (activeTab === 'Tarjeta de crédito') {
            matchesTab = acc.type === 'Tarjeta de crédito';
        } else if (activeTab === 'Inversión') {
            matchesTab = acc.type === 'Inversión';
        } else if (activeTab === 'Otros') {
            matchesTab = acc.type !== 'Cuenta bancaria' && 
                         acc.type !== 'Tarjeta de crédito' && 
                         acc.type !== 'Inversión';
        }

        return matchesSearch && matchesTab;
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !institution || balance === '') {
            setFormError('Por favor, completa los campos requeridos.');
            return;
        }

        // Determine variants and assets automatically
        let typeVariant: 'primary' | 'success' | 'warning' = 'primary';
        if (type === 'Tarjeta de crédito') {
            typeVariant = 'warning';
        } else if (type === 'Inversión') {
            typeVariant = 'success';
        }

        // Determine bank styles
        let bankLogoBg = '#475569'; // default slate
        let bankLogoContent = institution.substring(0, 4).toUpperCase();

        const instLower = institution.toLowerCase();
        if (instLower.includes('bbva')) {
            bankLogoBg = '#004481';
            bankLogoContent = type === 'Tarjeta de crédito' ? 'TC_B' : 'BBVA';
        } else if (instLower.includes('santander')) {
            bankLogoBg = type === 'Tarjeta de crédito' ? '#eb5757' : '#1a1a1a';
            bankLogoContent = type === 'Tarjeta de crédito' ? 'TC_S' : 'SANT';
        } else if (instLower.includes('banorte')) {
            bankLogoBg = '#e63946';
            bankLogoContent = 'BANO';
        } else if (instLower.includes('gbm')) {
            bankLogoBg = currency === 'USD' ? '#2d2d2d' : '#1db954';
            bankLogoContent = currency === 'USD' ? 'GBM_U' : 'GBM+';
        } else if (type === 'Tarjeta de crédito') {
            bankLogoBg = '#334155';
            bankLogoContent = 'TC_B';
        }

        setSubmitting(true);
        setFormError('');

        try {
            const response = await fetch('/api/accounts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    institution,
                    type,
                    typeVariant,
                    number: number ? `•••• ${number.slice(-4)}` : '•••• 0000',
                    balance: Number(balance),
                    currency,
                    bankLogoBg,
                    bankLogoContent
                })
            });

            if (!response.ok) {
                throw new Error("Failed to create account");
            }

            // Clear form and reload data
            setName('');
            setInstitution('');
            setType('Cuenta bancaria');
            setNumber('');
            setBalance('');
            setCurrency('MXN');
            setIsModalOpen(false);
            
            loadData();
        } catch (err) {
            console.error("Submit account error:", err);
            setFormError('Error al crear la cuenta. Por favor, intenta de nuevo.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={styles.container}>
            <Header 
                greeting="Cuentas"
                subtitle="Administra todas tus cuentas financieras en un solo lugar."
                actionLabel="Agregar cuenta"
                onActionClick={() => setIsModalOpen(true)}
            />

            <AccountsTopMetrics accounts={accounts} saldoTrend={saldoTrend} />
            
            <div style={{display:'flex', flexDirection:'column', gap: 0}}>
                <AccountsControls 
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                />
                <AccountsTable 
                    accounts={filteredAccounts}
                    onAddAccountClick={() => setIsModalOpen(true)}
                />
            </div>

            {/* Modal de Agregar Cuenta */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Agregar Cuenta">
                {formError && (
                    <div style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.75rem', marginBottom: '1.25rem', color: '#f43f5e', fontSize: 'var(--fs-xs)', fontWeight: 600 }}>
                        {formError}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Nombre de la Cuenta</label>
                        <input 
                            type="text" 
                            placeholder="Ej. Cuenta Corriente Principal, Ahorros Banorte"
                            className={styles.formInput}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Institución / Banco</label>
                        <input 
                            type="text" 
                            placeholder="Ej. BBVA México, Santander, GBM+, Banorte"
                            className={styles.formInput}
                            value={institution}
                            onChange={(e) => setInstitution(e.target.value)}
                            required
                        />
                    </div>

                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Tipo de Cuenta</label>
                            <select 
                                className={styles.formSelect}
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                            >
                                <option value="Cuenta bancaria">Cuenta bancaria</option>
                                <option value="Tarjeta de crédito">Tarjeta de crédito</option>
                                <option value="Inversión">Inversión</option>
                                <option value="Otros">Otros</option>
                            </select>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Últimos 4 Dígitos</label>
                            <input 
                                type="text" 
                                maxLength={4}
                                placeholder="Ej. 1234"
                                className={styles.formInput}
                                value={number}
                                onChange={(e) => setNumber(e.target.value.replace(/\D/g, ''))}
                            />
                        </div>
                    </div>

                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Saldo Inicial</label>
                            <input 
                                type="number" 
                                step="0.01"
                                placeholder="0.00"
                                className={styles.formInput}
                                value={balance}
                                onChange={(e) => setBalance(e.target.value)}
                                required
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Divisa / Moneda</label>
                            <select 
                                className={styles.formSelect}
                                value={currency}
                                onChange={(e) => setCurrency(e.target.value)}
                            >
                                <option value="MXN">MXN ($)</option>
                                <option value="USD">USD ($)</option>
                                <option value="EUR">EUR (€)</option>
                            </select>
                        </div>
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
                            {submitting ? 'Guardando...' : 'Agregar'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
