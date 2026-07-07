"use client";

import React, { useState, useTransition, useMemo } from 'react';
import { Header } from '@/shared/ui/layout/Header/Header';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { MetricsSection } from '@/shared/ui/layout/MetricsSection/MetricsSection';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import { Toolbar } from '@/shared/ui/display/toolbar/Toolbar';
import { AccountsTable } from '@/features/accounts/components/AccountsTable';
import { Modal } from '@/shared/ui/Modal/Modal';
import { FormInput } from '@/shared/ui/forms/Form/FormInput';
import { FormSelect } from '@/shared/ui/forms/Form/FormSelect';
import { FormError } from '@/shared/ui/forms/Form/FormError';
import { FormActions } from '@/shared/ui/forms/Form/FormActions';
import styles from '@/features/accounts/components/Accounts.module.css';
import { getBankStyle } from '@/features/accounts/utils/bankStyles';
import { formatCurrency } from '@/shared/utils/format';
import { createAccountAction } from '@/shared/services/actions';
import type { Account } from '@/shared/db/db';

function calculateAccountTrend(saldoTrend: number[]) {
    if (!saldoTrend || saldoTrend.length < 2) {
        return { value: '0.0%', isPositive: true };
    }
    const prev = saldoTrend[saldoTrend.length - 2];
    const last = saldoTrend[saldoTrend.length - 1];
    const isPositive = last >= prev;
    const pct = prev !== 0 ? ((Math.abs(last - prev) / prev) * 100).toFixed(1) : '0.0';
    return { value: `${pct}%`, isPositive };
}

interface AccountsClientWrapperProps {
    initialAccounts: Account[];
    saldoTrend: number[];
    metrics: {
        totalBalance: number;
        bankBalance: number;
        bankCount: number;
        cardBalance: number;
        cardCount: number;
        investmentBalance: number;
        investmentCount: number;
        otherBalance: number;
        otherCount: number;
    };
}

export function AccountsClientWrapper({ initialAccounts, saldoTrend, metrics: initialMetrics }: AccountsClientWrapperProps) {
    const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
    const [isPending, startTransition] = useTransition();

    // Filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState<Partial<Record<keyof Account, string[]>>>({});
    const [sortConfig, setSortConfig] = useState<{ key: keyof Account; direction: 'asc' | 'desc' } | null>(null);

    const sortOptions = [
        { label: 'Nombre', key: 'name' as keyof Account },
        { label: 'Saldo', key: 'balance' as keyof Account },
        { label: 'Tipo', key: 'type' as keyof Account },
        { label: 'Institución', key: 'institution' as keyof Account }
    ];

    function handleSetFilter(key: keyof Account, val: string[]) {
        setFilters(prev => ({ ...prev, [key]: val }));
    }

    function handleClearFilters() {
        setSearchTerm('');
        setFilters({});
        setSortConfig(null);
    }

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

    // Filter and Sort accounts
    const sortedAndFilteredAccounts = useMemo(() => {
        const result = accounts.filter(acc => {
            const matchesSearch = 
                acc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                acc.institution.toLowerCase().includes(searchTerm.toLowerCase()) || 
                (acc.number || '').toLowerCase().includes(searchTerm.toLowerCase());

            const typeFilters = filters.type || [];
            const matchesType = typeFilters.length === 0 || typeFilters.includes(acc.type) || (typeFilters.includes('Otros') && acc.type !== 'Cuenta bancaria' && acc.type !== 'Tarjeta de crédito' && acc.type !== 'Inversión');

            return matchesSearch && matchesType;
        });

        if (sortConfig) {
            const { key, direction } = sortConfig;
            result.sort((a, b) => {
                let aVal = a[key];
                let bVal = b[key];

                if (aVal === bVal) return 0;
                if (aVal === undefined || aVal === null) return 1;
                if (bVal === undefined || bVal === null) return -1;

                if (typeof aVal === 'string' && typeof bVal === 'string') {
                    return direction === 'asc'
                        ? aVal.localeCompare(bVal)
                        : bVal.localeCompare(aVal);
                }

                return direction === 'asc'
                    ? (aVal < bVal ? -1 : 1)
                    : (aVal > bVal ? -1 : 1);
            });
        }
        return result;
    }, [accounts, searchTerm, filters, sortConfig]);

    // Recalculate metrics dynamically based on accounts state
    const metrics = useMemo(() => {
        const bankAccounts = accounts.filter(a => a.type === 'Cuenta bancaria');
        const bankBalance = bankAccounts.reduce((sum, a) => sum + a.balance, 0);
        const bankCount = bankAccounts.length;

        const cardAccounts = accounts.filter(a => a.type === 'Tarjeta de crédito');
        const cardBalance = cardAccounts.reduce((sum, a) => sum + a.balance, 0);
        const cardCount = cardAccounts.length;

        const investmentAccounts = accounts.filter(a => a.type === 'Inversión');
        const investmentBalance = investmentAccounts.reduce((sum, a) => sum + a.balance, 0);
        const investmentCount = investmentAccounts.length;

        const otherAccounts = accounts.filter(
            a => a.type !== 'Cuenta bancaria' && a.type !== 'Tarjeta de crédito' && a.type !== 'Inversión'
        );
        const otherBalance = otherAccounts.reduce((sum, a) => sum + a.balance, 0);
        const otherCount = otherAccounts.length;

        const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

        return {
            totalBalance,
            bankBalance,
            bankCount,
            cardBalance,
            cardCount,
            investmentBalance,
            investmentCount,
            otherBalance,
            otherCount
        };
    }, [accounts]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!name || !institution || balance === '') {
            setFormError('Por favor, completa los campos requeridos.');
            return;
        }

        let typeVariant: 'primary' | 'success' | 'warning' = 'primary';
        if (type === 'Tarjeta de crédito') {
            typeVariant = 'warning';
        } else if (type === 'Inversión') {
            typeVariant = 'success';
        }

        const { bankLogoBg, bankLogoContent } = getBankStyle(institution, type, currency);

        setSubmitting(true);
        setFormError('');

        startTransition(async () => {
            try {
                const res = await createAccountAction({
                    name,
                    institution,
                    type,
                    typeVariant,
                    number: number ? `•••• ${number.slice(-4)}` : '•••• 0000',
                    balance: Number(balance),
                    currency,
                    bankLogoBg,
                    bankLogoContent
                });

                if (res.isOk) {
                    setAccounts(prev => [...prev, res.value]);
                    setName('');
                    setInstitution('');
                    setType('Cuenta bancaria');
                    setNumber('');
                    setBalance('');
                    setCurrency('MXN');
                    setIsModalOpen(false);
                } else {
                    setFormError(res.error.message);
                }
            } catch (err) {
                console.error("Submit account error:", err);
                setFormError('Error al crear la cuenta. Por favor, intenta de nuevo.');
            } finally {
                setSubmitting(false);
            }
        });
    };

    return (
        <div className={styles.container}>
            <Header 
                greeting="Cuentas"
                subtitle="Administra todas tus cuentas financieras en un solo lugar."
                actionLabel="Agregar cuenta"
                onActionClick={() => setIsModalOpen(true)}
            />

            <MetricsSection
                hero={{
                    label: "Saldo total",
                    value: formatCurrency(metrics.totalBalance),
                    trend: {
                        ...calculateAccountTrend(saldoTrend),
                        label: "vs. mes anterior"
                    },
                    sparklineData: saldoTrend
                }}
                allowVisibilityToggle={true}
                isLoading={isPending}
                skeletonCount={4}
            >
                <MetricCard
                    title="Cuentas bancarias"
                    value={formatCurrency(metrics.bankBalance)}
                    count={`${metrics.bankCount} ${metrics.bankCount === 1 ? 'cuenta' : 'cuentas'}`}
                    icon={<Icon name="bank" size={16} />}
                />
                <MetricCard
                    title="Tarjetas de crédito"
                    value={formatCurrency(metrics.cardBalance)}
                    count={`${metrics.cardCount} ${metrics.cardCount === 1 ? 'cuenta' : 'cuentas'}`}
                    isDanger={metrics.cardBalance < 0}
                    icon={<Icon name="credit-card" size={16} />}
                />
                <MetricCard
                    title="Inversiones"
                    value={formatCurrency(metrics.investmentBalance)}
                    count={`${metrics.investmentCount} ${metrics.investmentCount === 1 ? 'cuenta' : 'cuentas'}`}
                    icon={<Icon name="chart-bar" size={16} />}
                />
                <MetricCard
                    title="Otros"
                    value={formatCurrency(metrics.otherBalance)}
                    count={`${metrics.otherCount} ${metrics.otherCount === 1 ? 'cuenta' : 'cuentas'}`}
                    icon={<Icon name="dots" size={16} />}
                />
            </MetricsSection>
            
            <div className={styles.tableSection}>
                <div className={styles.toolbarWrapper}>
                    <Toolbar<Account>
                        search={{
                            query: searchTerm,
                            setQuery: setSearchTerm,
                            placeholder: "Buscar cuenta..."
                        }}
                        filter={{
                            fields: [
                                { key: 'type', label: 'Tipo' },
                                { key: 'institution', label: 'Institución' }
                            ],
                            filters: filters,
                            setFilter: handleSetFilter,
                            getUniqueValues: (key: keyof Account): string[] => {
                                if (key === 'type') return ['Cuenta bancaria', 'Tarjeta de crédito', 'Inversión', 'Otros'];
                                if (key === 'institution') return Array.from(new Set(accounts.map(a => a.institution)));
                                return [];
                            },
                            clearFilters: handleClearFilters
                        }}
                        sort={{
                            options: sortOptions,
                            config: sortConfig,
                            setConfig: setSortConfig
                        }}
                    />
                </div>
                <AccountsTable 
                    accounts={sortedAndFilteredAccounts}
                    onAddAccountClick={() => setIsModalOpen(true)}
                />
            </div>

            {/* Modal de Agregar Cuenta */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Agregar Cuenta">
                <FormError error={formError} />

                <form onSubmit={handleSubmit}>
                    <FormInput 
                        label="Nombre de la Cuenta"
                        type="text"
                        placeholder="Ej. Cuenta Corriente Principal, Ahorros Banorte"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        disabled={submitting}
                    />

                    <FormInput 
                        label="Institución / Banco"
                        type="text"
                        placeholder="Ej. BBVA México, Santander, GBM+, Banorte"
                        value={institution}
                        onChange={(e) => setInstitution(e.target.value)}
                        required
                        disabled={submitting}
                    />

                    <div className={styles.formRow}>
                        <FormSelect 
                            label="Tipo de Cuenta"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            disabled={submitting}
                        >
                            <option value="Cuenta bancaria">Cuenta bancaria</option>
                            <option value="Tarjeta de crédito">Tarjeta de crédito</option>
                            <option value="Inversión">Inversión</option>
                            <option value="Otros">Otros</option>
                        </FormSelect>
                        <FormInput 
                            label="Últimos 4 Dígitos"
                            type="text"
                            maxLength={4}
                            placeholder="Ej. 1234"
                            value={number}
                            onChange={(e) => setNumber(e.target.value.replace(/\D/g, ''))}
                            disabled={submitting}
                        />
                    </div>

                    <div className={styles.formRow}>
                        <FormInput 
                            label="Saldo Inicial"
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={balance}
                            onChange={(e) => setBalance(e.target.value)}
                            required
                            disabled={submitting}
                        />
                        <FormSelect 
                            label="Divisa / Moneda"
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value)}
                            disabled={submitting}
                        >
                            <option value="MXN">MXN ($)</option>
                            <option value="USD">USD ($)</option>
                            <option value="EUR">EUR (€)</option>
                        </FormSelect>
                    </div>

                    <FormActions 
                        onCancel={() => setIsModalOpen(false)}
                        submitting={submitting}
                        submitLabel="Agregar"
                    />
                </form>
            </Modal>
        </div>
    );
}
