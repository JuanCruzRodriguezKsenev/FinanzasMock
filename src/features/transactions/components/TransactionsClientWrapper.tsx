"use client";

import React, { useState, useEffect, useMemo, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/shared/ui/layout/Header/Header';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { MetricsSection } from '@/shared/ui/layout/MetricsSection/MetricsSection';
import { Sparkline } from '@/shared/ui/display/Sparkline/Sparkline';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import { TransactionsTable } from '@/features/transactions/components/TransactionsTable';
import { Toolbar } from '@/shared/ui/display/toolbar/Toolbar';
import { Modal } from '@/shared/ui/Modal/Modal';
import { FormInput } from '@/shared/ui/forms/Form/FormInput';
import { FormSelect } from '@/shared/ui/forms/Form/FormSelect';
import { FormError } from '@/shared/ui/forms/Form/FormError';
import { FormActions } from '@/shared/ui/forms/Form/FormActions';
import styles from '@/features/transactions/components/Transactions.module.css';
import { createTransactionAction } from '@/shared/services/actions';
import type { Transaction, Account } from '@/shared/db/db';
import { formatCurrency } from '@/shared/utils/format';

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

interface TransactionsClientWrapperProps {
    initialTransactions: Transaction[];
    accounts: Account[];
    netoTrend: number[];
    ingresosTrend: number[];
    gastosTrend: number[];
    globalMetrics: {
        ingresos: number;
        gastos: number;
        ahorro: number;
        transactionCount: number;
    };
    lang: string;
}

export function TransactionsClientWrapper({
    initialTransactions,
    accounts,
    netoTrend,
    ingresosTrend,
    gastosTrend,
    globalMetrics,
    lang
}: TransactionsClientWrapperProps) {
    const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
    const [isPending, startTransition] = useTransition();

    // Filtros y Ordenamiento
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState<Partial<Record<keyof Transaction, string[]>>>({});
    const [sortConfig, setSortConfig] = useState<{ key: keyof Transaction; direction: 'asc' | 'desc' } | null>(null);

    const searchParams = useSearchParams();

    useEffect(() => {
        const categoryParam = searchParams?.get('category');
        if (categoryParam) {
            setFilters(prev => ({
                ...prev,
                category: [categoryParam]
            }));
        }
    }, [searchParams]);

    const sortOptions = [
        { label: 'Fecha', key: 'date' as keyof Transaction },
        { label: 'Monto', key: 'amount' as keyof Transaction },
        { label: 'Descripción', key: 'description' as keyof Transaction },
        { label: 'Categoría', key: 'category' as keyof Transaction }
    ];

    function handleSetFilter(key: keyof Transaction, val: string[]) {
        setFilters(prev => ({ ...prev, [key]: val }));
    }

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

    useEffect(() => {
        if (accounts.length > 0 && !accountName) {
            setAccountName(accounts[0].name);
        }
    }, [accounts, accountName]);

    function handleClearFilters() {
        setSearchTerm('');
        setFilters({});
        setSortConfig(null);
    }

    // Filtrar transacciones
    const filteredTxns = useMemo(() => {
        return transactions.filter(t => {
            const matchesSearch = 
                t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                t.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
                (t.subDescription || '').toLowerCase().includes(searchTerm.toLowerCase());
            
            const accountFilters = filters.account || [];
            const matchesAccount = accountFilters.length === 0 || accountFilters.includes(t.account);

            const categoryFilters = filters.category || [];
            const matchesCategory = categoryFilters.length === 0 || categoryFilters.includes(t.category);

            const typeFilters = filters.type || [];
            const matchesType = typeFilters.length === 0 || typeFilters.includes(t.type);

            return matchesSearch && matchesAccount && matchesCategory && matchesType;
        });
    }, [transactions, searchTerm, filters]);

    // Ordenar transacciones
    const sortedAndFilteredTxns = useMemo(() => {
        const result = [...filteredTxns];
        if (sortConfig) {
            const { key, direction } = sortConfig;
            result.sort((a, b) => {
                let aVal = a[key];
                let bVal = b[key];

                if (key === 'amount') {
                    aVal = Math.abs(a.amount);
                    bVal = Math.abs(b.amount);
                }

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
    }, [filteredTxns, sortConfig]);

    const hasFilters = searchTerm !== '' || Object.values(filters).some(arr => arr && arr.length > 0);

    const metrics = useMemo(() => {
        if (!hasFilters && globalMetrics) {
            // Include newly created transactions that are in the transactions state but not yet processed in the static globalMetrics
            const extraTxns = transactions.filter(t1 => !initialTransactions.some(t2 => t2.id === t1.id));
            
            const extraIngresos = extraTxns
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + Math.abs(t.amount), 0);
            
            const extraGastos = extraTxns
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + Math.abs(t.amount), 0);

            return {
                ingresos: globalMetrics.ingresos + extraIngresos,
                gastos: globalMetrics.gastos + extraGastos,
                neto: (globalMetrics.ingresos + extraIngresos) - (globalMetrics.gastos + extraGastos),
                count: globalMetrics.transactionCount + extraTxns.length
            };
        }

        const ingresos = filteredTxns
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const gastos = filteredTxns
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const neto = ingresos - gastos;

        return {
            ingresos,
            gastos,
            neto,
            count: filteredTxns.length
        };
    }, [filteredTxns, globalMetrics, hasFilters, transactions, initialTransactions]);

    // Listas únicas para los selectores
    const accountsList = useMemo(() => Array.from(new Set(transactions.map(t => t.account))), [transactions]);
    const categoriesList = useMemo(() => Array.from(new Set(transactions.map(t => t.category))), [transactions]);

    // Enviar transacción
    async function handleSubmit(e: React.FormEvent) {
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

        startTransition(async () => {
            try {
                const res = await createTransactionAction({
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
                });

                if (res.isOk) {
                    setTransactions(prev => [res.value, ...prev]);
                    // Resetear formulario y cerrar modal
                    setDesc('');
                    setSubDesc('');
                    setAmount('');
                    setType('expense');
                    setIsModalOpen(false);
                } else {
                    setFormError(res.error.message);
                }
            } catch (error) {
                console.error("Submit transaction error:", error);
                setFormError('Ocurrió un error al registrar la transacción. Intenta nuevamente.');
            } finally {
                setSubmitting(false);
            }
        });
    }

    const typeFilters = filters.type || [];
    const isNetoMuted = (typeFilters.length > 0 && !(typeFilters.includes('income') && typeFilters.includes('expense'))) || (hasFilters && (metrics.ingresos === 0 || metrics.gastos === 0));
    const isIngresosMuted = (typeFilters.length > 0 && !typeFilters.includes('income')) || (hasFilters && metrics.ingresos === 0);
    const isGastosMuted = (typeFilters.length > 0 && !typeFilters.includes('expense')) || (hasFilters && metrics.gastos === 0);

    return (
        <div className={styles.container}>
            <Header 
                greeting="Transacciones"
                subtitle="Consulta y gestiona todas tus transacciones en un solo lugar."
                actionLabel="Nueva transacción"
                onActionClick={() => setIsModalOpen(true)}
            />

            <MetricsSection
                hero={{
                    label: "Neto",
                    value: `${metrics.neto >= 0 ? '' : '-'}${formatCurrency(Math.abs(metrics.neto))}`,
                    trend: hasFilters ? undefined : {
                        value: metrics.neto >= 0 ? '20.8%' : '10.2%',
                        isPositive: metrics.neto >= 0,
                        label: 'vs. mes anterior'
                    },
                    icon: <Icon name="credit-card" size={16} />,
                    sparklineData: hasFilters ? undefined : netoTrend,
                    lang: lang,
                    isMuted: isNetoMuted
                }}
                isLoading={isPending}
                skeletonCount={3}
                allowVisibilityToggle={true}
            >
                <MetricCard
                    title="Total ingresos"
                    value={formatCurrency(metrics.ingresos)}
                    trend={hasFilters ? undefined : { value: '12.3%', isPositive: true, label: 'vs. mes anterior' }}
                    icon={<Icon name="arrow-down" size={16} />}
                    iconBg="var(--color-success-light)"
                    iconColor="var(--color-success)"
                    sparkline={hasFilters ? undefined : <Sparkline data={ingresosTrend} color="var(--color-success)" lang={lang} />}
                    isMuted={isIngresosMuted}
                />

                <MetricCard
                    title="Total gastos"
                    value={formatCurrency(metrics.gastos)}
                    trend={hasFilters ? undefined : { value: '4.7%', isPositive: false, isRising: true, label: 'vs. mes anterior' }}
                    isDanger={true}
                    icon={<Icon name="arrow-up" size={16} />}
                    iconBg="var(--color-danger-light)"
                    iconColor="var(--color-danger)"
                    sparkline={hasFilters ? undefined : <Sparkline data={gastosTrend} color="var(--color-danger)" lang={lang} isInverted={true} />}
                    isMuted={isGastosMuted}
                />

                <MetricCard
                    title="Transacciones"
                    value={metrics.count.toString()}
                    icon={<Icon name="list" size={16} />}
                    iconBg="var(--color-purple-light)"
                    iconColor="var(--color-purple)"
                    isSensitive={false}
                />
            </MetricsSection>

            <div className={styles.tableWrapper}>
                <div className={styles.toolbarWrapper}>
                    <Toolbar<Transaction>
                        search={{
                            query: searchTerm,
                            setQuery: setSearchTerm,
                            placeholder: "Buscar transacción..."
                        }}
                        filter={{
                            fields: [
                                { key: 'account', label: 'Cuenta' },
                                { key: 'category', label: 'Categoría' },
                                { key: 'type', label: 'Tipo' }
                            ],
                            filters: filters,
                            setFilter: handleSetFilter,
                            getUniqueValues: (key: keyof Transaction): string[] => {
                                if (key === 'account') return accountsList;
                                if (key === 'category') return categoriesList;
                                if (key === 'type') return ['income', 'expense', 'transfer'];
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
                <TransactionsTable 
                    transactions={sortedAndFilteredTxns}
                    loading={isPending}
                />
            </div>

            {/* Modal de Registro de Transacción */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nueva Transacción">
                <FormError error={formError} />

                <form onSubmit={handleSubmit}>
                    <div className={styles.formRow}>
                        <FormSelect 
                            label="Tipo"
                            value={type}
                            onChange={(e) => setType(e.target.value as 'income' | 'expense' | 'transfer')}
                            disabled={submitting}
                        >
                            <option value="expense">Gasto (-)</option>
                            <option value="income">Ingreso (+)</option>
                            <option value="transfer">Transferencia</option>
                        </FormSelect>
                        <FormInput 
                            label="Monto"
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                            disabled={submitting}
                        />
                    </div>

                    <FormInput 
                        label="Descripción / Establecimiento"
                        type="text"
                        placeholder="Ej. Supermercado, Netflix, Pago de nómina"
                        value={desc}
                        onChange={(e) => setDesc(e.target.value)}
                        required
                        disabled={submitting}
                    />

                    <FormInput 
                        label="Detalle / Sub-descripción"
                        type="text"
                        placeholder="Ej. Compra de despensa, suscripción mensual"
                        value={subDesc}
                        onChange={(e) => setSubDesc(e.target.value)}
                        disabled={submitting}
                    />

                    <div className={styles.formRow}>
                        <FormSelect 
                            label="Cuenta"
                            value={accountName}
                            onChange={(e) => setAccountName(e.target.value)}
                            disabled={submitting}
                        >
                            {accounts.map(acc => (
                                <option key={acc.id} value={acc.name}>{acc.name}</option>
                            ))}
                        </FormSelect>
                        <FormSelect 
                            label="Categoría"
                            value={categoryName}
                            onChange={(e) => setCategoryName(e.target.value)}
                            disabled={submitting}
                        >
                            {Object.keys(CATEGORY_MAPS).map(catName => (
                                <option key={catName} value={catName}>{catName}</option>
                            ))}
                        </FormSelect>
                    </div>

                    <FormSelect 
                        label="Método de Pago"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        disabled={submitting}
                    >
                        <option value="Tarjeta de débito">Tarjeta de débito</option>
                        <option value="Tarjeta de crédito">Tarjeta de crédito</option>
                        <option value="Transferencia">Transferencia bancaria</option>
                        <option value="Efectivo">Efectivo</option>
                    </FormSelect>

                    <FormActions 
                        onCancel={() => setIsModalOpen(false)}
                        submitting={submitting}
                        submitLabel="Registrar"
                    />
                </form>
            </Modal>
        </div>
    );
}
