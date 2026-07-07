"use client";

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import styles from '@/features/budgets/Budgets.module.css';
import { Card } from '@/shared/ui/display/Card/Card';
import { Button } from '@/shared/ui/forms/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { MetricsSection } from '@/shared/ui/layout/MetricsSection/MetricsSection';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import { Header } from '@/shared/ui/layout/Header/Header';
import { ProgressBar } from '@/shared/ui/display/ProgressBar/ProgressBar';
import { FormInput } from '@/shared/ui/forms/Form/FormInput';
import { FormActions } from '@/shared/ui/forms/Form/FormActions';
import { TipBanner } from '@/shared/ui/feedback/TipBanner/TipBanner';
import { Badge } from '@/shared/ui/display/Badge/Badge';
import { Table } from '@/shared/ui/display/Table/Table';

import { getCategoryIconInfo } from '@/shared/utils/categoryIcons';
import { useMetricsVisibility } from '@/shared/ui/layout/MetricsSection/MetricsVisibilityContext';
import { createBudgetAction } from '@/shared/services/actions';
import type { Budget, Transaction } from '@/shared/db/db';

const PRESET_COLORS = [
    { value: '#0a52f5', label: 'Azul' },
    { value: '#10b981', label: 'Verde' },
    { value: '#f59e0b', label: 'Naranja' },
    { value: '#8b5cf6', label: 'Púrpura' },
    { value: '#f43f5e', label: 'Rosa' },
    { value: '#94a3b8', label: 'Gris' }
];

function getCategoryVariant(category: string) {
    const cat = category.toLowerCase();
    if (cat === 'ingresos') return 'success';
    if (cat === 'alimentación') return 'danger';
    if (cat === 'entretenimiento') return 'purple';
    if (cat === 'transporte' || cat === 'compras') return 'warning';
    if (cat === 'vivienda' || cat === 'ahorro') return 'primary';
    return 'neutral';
}

interface BudgetsClientWrapperProps {
    initialBudgets: Budget[];
    initialTransactions: Transaction[];
    lang: string;
}

export function BudgetsClientWrapper({
    initialBudgets,
    initialTransactions,
    lang
}: BudgetsClientWrapperProps) {
    const { isContentVisible, toggleVisibility } = useMetricsVisibility();
    const [budgets, setBudgets] = useState<Budget[]>(initialBudgets);
    const [isPending, startTransition] = useTransition();

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newLabel, setNewLabel] = useState('');
    const [newLimit, setNewLimit] = useState('');
    const [newColor, setNewColor] = useState('#0a52f5');
    const [isSaving, setIsSaving] = useState(false);

    // Add budget handler
    const handleAddBudget = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newLabel || !newLimit) return;
        
        setIsSaving(true);
        startTransition(async () => {
            try {
                const response = await createBudgetAction({
                    label: newLabel,
                    limit: Number(newLimit),
                    used: 0,
                    color: newColor
                });

                if (response.isOk) {
                    setBudgets(prev => [...prev, response.value]);
                    setNewLabel('');
                    setNewLimit('');
                    setNewColor('#0a52f5');
                    setIsModalOpen(false);
                } else {
                    alert(response.error.message || "Error al crear el presupuesto");
                }
            } catch (error) {
                console.error("Failed to create budget:", error);
                alert("Error de conexión al crear el presupuesto");
            } finally {
                setIsSaving(false);
            }
        });
    };

    // Calculate summary statistics
    const totalLimit = budgets.reduce((acc, b) => acc + b.limit, 0);
    const totalUsed = budgets.reduce((acc, b) => acc + b.used, 0);
    const totalAvailable = totalLimit - totalUsed;
    const usedPct = totalLimit > 0 ? Math.round((totalUsed / totalLimit) * 100) : 0;
    
    // Dynamic alerts
    const exceededCategoriesCount = budgets.filter(b => b.limit > 0 && b.used > b.limit).length;
    const alertCategoriesCount = budgets.filter(b => b.limit > 0 && b.used <= b.limit && (b.used / b.limit) > 0.85).length;

    // Dynamic month details
    const now = new Date();
    const currentMonth = now.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
    const capitalizedMonth = currentMonth.charAt(0).toUpperCase() + currentMonth.slice(1);
    
    // Remaining days calculation
    const year = now.getFullYear();
    const month = now.getMonth();
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    const remainingDays = totalDaysInMonth - now.getDate();

    return (
        <div className={styles.container}>
            {/* Header */}
            <Header 
                greeting="Presupuestos"
                subtitle="Planifica, asigna y controla tus gastos mensuales."
                actions={
                    <>
                        <Button variant="secondary" onClick={() => window.print()} icon={
                            <Icon name="download" size={14} />
                        }>
                            Exportar
                        </Button>
                        <Button variant="primary" onClick={() => setIsModalOpen(true)} icon={
                            <Icon name="plus" size={14} strokeWidth={2.5} />
                        }>
                            Nuevo presupuesto
                        </Button>
                    </>
                }
            />

            {/* Month Selector */}
            <div className={styles.monthSelector}>
                <div className={styles.monthDropdown}>
                    <Icon name="calendar" size={14} />
                    <span>{capitalizedMonth}</span>
                    <Icon name="chevron-down" size={12} strokeWidth={2.5} />
                </div>
                <button className={styles.monthNavBtn} aria-label="Mes anterior">
                    <Icon name="chevron-left" size={14} strokeWidth={2.5} />
                </button>
                <button className={styles.monthNavBtn} aria-label="Mes siguiente">
                    <Icon name="chevron-right" size={14} strokeWidth={2.5} />
                </button>
            </div>

            {/* Summary metrics */}
            <MetricsSection
                heroComponent={
                    <Card className={`${styles.budgetHeroCard} ${
                        usedPct > 100 
                            ? styles.heroDanger 
                            : usedPct > 85 
                                ? styles.heroWarning 
                                : styles.heroNormal
                    }`}>
                        <div className={styles.heroContent}>
                            <div className={styles.heroHeader}>
                                <span className={styles.heroLabel}>
                                    Resumen general
                                </span>
                                <div className={styles.headerActions}>
                                    <span className={styles.pctPill}>
                                        {usedPct}% utilizado
                                    </span>
                                    <button
                                        type="button"
                                        className={styles.visibilityButton}
                                        onClick={toggleVisibility}
                                        aria-label={isContentVisible ? "Ocultar saldos" : "Mostrar saldos"}
                                        title={isContentVisible ? "Ocultar saldos" : "Mostrar saldos"}
                                    >
                                        {isContentVisible ? (
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                                <circle cx="12" cy="12" r="3"/>
                                            </svg>
                                        ) : (
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                                                <line x1="1" y1="1" x2="23" y2="23"/>
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div className={styles.valuesContainer}>
                                <div className={styles.valueGroupMain}>
                                    <span className={styles.valueLabel}>Gastado</span>
                                    <span className={styles.valueText}>
                                        {isContentVisible 
                                            ? `$${totalUsed.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                                            : '••••••'}
                                    </span>
                                </div>
                                <div className={styles.valueDivider} />
                                <div className={styles.valueGroupSec}>
                                    <span className={styles.valueLabel}>Presupuestado</span>
                                    <span className={styles.valueText}>
                                        {isContentVisible 
                                            ? `$${totalLimit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                                            : '••••••'}
                                    </span>
                                </div>
                            </div>
                            <div className={styles.barContext}>
                                <ProgressBar 
                                    percentage={usedPct} 
                                    color="rgba(255, 255, 255, 0.95)"
                                    height="0.55rem"
                                    className={styles.heroProgressBar}
                                />
                                <div className={styles.infoRow}>
                                    <span>
                                        {isContentVisible ? (
                                            totalAvailable >= 0 
                                                ? `$${totalAvailable.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} restante`
                                                : `$${Math.abs(totalAvailable).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} excedido`
                                        ) : (
                                            totalAvailable >= 0 ? '•••••• restante' : '•••••• excedido'
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </Card>
                }
                isLoading={isPending}
                skeletonCount={3}
                allowVisibilityToggle={true}
            >
                {/* Exceeded Categories */}
                <MetricCard
                    title="Categorías excedidas"
                    value={exceededCategoriesCount}
                    count={`de ${budgets.length} categorías en total`}
                    icon={<Icon name="alert" size={20} />}
                    isDanger={exceededCategoriesCount > 0}
                    iconBg={exceededCategoriesCount > 0 ? "var(--color-danger-light)" : "var(--color-success-light)"}
                    iconColor={exceededCategoriesCount > 0 ? "var(--color-danger)" : "var(--color-success)"}
                />

                {/* Alert Categories */}
                <MetricCard
                    title="Categorías en alerta"
                    value={alertCategoriesCount}
                    count="cerca del límite (>85%)"
                    icon={<Icon name="clock" size={20} />}
                    iconBg={alertCategoriesCount > 0 ? "rgba(245, 158, 11, 0.15)" : "var(--color-primary-light)"}
                    iconColor={alertCategoriesCount > 0 ? "#f59e0b" : "var(--color-primary)"}
                />

                {/* Remaining days */}
                <MetricCard
                    title="Días restantes"
                    value={`${remainingDays} ${remainingDays === 1 ? 'día' : 'días'}`}
                    count={`de ${totalDaysInMonth} días del mes`}
                    icon={<Icon name="calendar" size={20} />}
                    isSensitive={false}
                />
            </MetricsSection>

            {/* Main grid */}
            <div className={styles.budgetMainGrid}>
                {/* Categories Table */}
                <Card className={styles.categoriesCard} noPadding>
                    <div className={styles.widgetHeader}>
                        <h2 className={styles.widgetTitle}>Categorías</h2>
                        <span className={styles.widgetLink} onClick={() => setIsModalOpen(true)}>Editar presupuesto</span>
                    </div>

                    {budgets.length === 0 ? (
                        <div className={styles.emptyState}>No hay presupuestos creados aún.</div>
                    ) : (
                        <Table
                            columns={[
                                {
                                    key: 'label',
                                    header: 'Categoría',
                                    render: (val: any, b: any) => {
                                        const iconInfo = getCategoryIconInfo(b.label);
                                        return (
                                            <div className={styles.catCell}>
                                                <div className={styles.catIconCircle} style={{ background: iconInfo.bg }}>
                                                    <span className={styles.catIcon}>{iconInfo.icon}</span>
                                                </div>
                                                <span className={styles.catName}>{b.label}</span>
                                            </div>
                                        );
                                    }
                                },
                                {
                                    key: 'limit',
                                    header: 'Presupuestado',
                                    render: (val: any) => `$${Number(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                },
                                {
                                    key: 'progress',
                                    header: 'Progreso',
                                    render: (val: any, b: any) => {
                                        const pct = b.limit > 0 ? Math.round((b.used / b.limit) * 100) : 0;
                                        return (
                                            <ProgressBar 
                                                percentage={pct} 
                                                color={b.color || '#3b82f6'} 
                                                height="0.35rem"
                                            />
                                        );
                                    }
                                },
                                {
                                    key: 'used',
                                    header: 'Gastado',
                                    render: (val: any, b: any) => {
                                        const pct = b.limit > 0 ? Math.round((b.used / b.limit) * 100) : 0;
                                        const isOverspent = b.used > b.limit;
                                        return (
                                            <div>
                                                <div>${b.used.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                <div className={`${styles.catPct} ${isOverspent ? styles.overspent : ''}`}>{pct}%</div>
                                            </div>
                                        );
                                    }
                                },
                                {
                                    key: 'available',
                                    header: 'Disponible',
                                    render: (val: any, b: any) => {
                                        const diff = b.limit - b.used;
                                        const isOverspent = b.used > b.limit;
                                        const diffPct = b.limit > 0 ? Math.round((Math.abs(diff) / b.limit) * 100) : 0;
                                        return (
                                            <div className={isOverspent ? styles.negative : styles.positive}>
                                                <div>{isOverspent ? '-' : ''}${Math.abs(diff).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                <div className={styles.catPct}>{diffPct}%</div>
                                            </div>
                                        );
                                    }
                                },
                                {
                                    key: 'arrow',
                                    header: '',
                                    render: () => <Icon name="chevron-right" size={14} stroke="#94a3b8" />
                                }
                            ]}
                            data={budgets}
                            emptyMessage="No hay presupuestos creados aún."
                            className={styles.catTable}
                        />
                    )}
                    
                    <div className={styles.addCatRow} onClick={() => setIsModalOpen(true)}>
                        <Icon name="plus" size={14} strokeWidth={2.5} />
                        Agregar categoría
                    </div>
                </Card>

                {/* Recent Transactions Column */}
                <Card className={styles.glassCard}>
                    <div className={styles.widgetHeader}>
                        <h2 className={styles.widgetTitle}>Transacciones recientes</h2>
                        <Link href={`/${lang}/transacciones`} className={styles.widgetLink}>Ver todas</Link>
                    </div>

                    {initialTransactions.length === 0 ? (
                        <div className={styles.emptyState}>No hay transacciones registradas.</div>
                    ) : (
                        <Table
                            columns={[
                                {
                                    key: 'date',
                                    header: 'Fecha',
                                    render: (val: any) => <span className={styles.rtxnDate}>{val}</span>
                                },
                                {
                                    key: 'description',
                                    header: 'Descripción',
                                    render: (val: any, t: any) => (
                                        <div className={styles.rtxnCell}>
                                            <div className={styles.rtxnIcon} style={{ background: t.categoryIconBg || 'rgba(255,255,255,0.05)' }}>
                                                <span className={styles.rtxnIconSpan}>{t.categoryIcon || '💸'}</span>
                                            </div>
                                            <span>{t.description}</span>
                                        </div>
                                    )
                                },
                                {
                                    key: 'category',
                                    header: 'Categoría',
                                    render: (val: any) => (
                                        <Badge variant={getCategoryVariant(val)}>
                                            {val}
                                        </Badge>
                                    )
                                },
                                {
                                    key: 'amount',
                                    header: 'Monto',
                                    align: 'right',
                                    render: (val: any, t: any) => {
                                        const isExpense = t.type === 'expense';
                                        return (
                                            <span className={`${styles.rtxnAmount} ${isExpense ? styles.minus : styles.plus}`}>
                                                {isExpense ? '-' : '+'}${Math.abs(t.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </span>
                                        );
                                    }
                                }
                            ]}
                            data={initialTransactions}
                            emptyMessage="No hay transacciones registradas."
                            className={styles.recentTxnTable}
                        />
                    )}

                    <Link href={`/${lang}/transacciones`} className={styles.verTodasBtn}>
                        <Icon name="shortcut" size={14} />
                        Ver todas las transacciones
                    </Link>
                </Card>
            </div>

            {/* Banner Tip */}
            <TipBanner 
                text={totalAvailable >= 0 
                    ? `Consejo: Estás por debajo de tu presupuesto en $${totalAvailable.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. ¡Vas por buen camino!`
                    : `Consejo: Has excedido tu presupuesto mensual por $${Math.abs(totalAvailable).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. Considera reducir gastos no esenciales.`
                }
                variant={totalAvailable >= 0 ? "info" : "danger"}
            />

            {/* Add Budget Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Presupuesto">
                <form onSubmit={handleAddBudget} className={styles.form}>
                    <FormInput 
                        label="Nombre de la Categoría"
                        type="text"
                        placeholder="Ej. Alimentación, Transporte, Servicios"
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                        required
                        disabled={isSaving}
                    />
                    
                    <FormInput 
                        label="Monto Límite (Mensual)"
                        type="number"
                        placeholder="Ej. 1000"
                        min="0"
                        step="any"
                        value={newLimit}
                        onChange={(e) => setNewLimit(e.target.value)}
                        required
                        disabled={isSaving}
                    />

                    <div className={styles.formGroup}>
                        <label>Color Temático</label>
                        <div className={styles.colorPresets}>
                            {PRESET_COLORS.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    className={`${styles.colorOption} ${newColor === c.value ? styles.colorOptionActive : ''}`}
                                    style={{ backgroundColor: c.value }}
                                    onClick={() => setNewColor(c.value)}
                                    title={c.label}
                                    aria-label={`Seleccionar color ${c.label}`}
                                />
                            ))}
                        </div>
                    </div>

                    <FormActions 
                        onCancel={() => setIsModalOpen(false)}
                        submitting={isSaving}
                        submitLabel="Crear presupuesto"
                    />
                </form>
            </Modal>
        </div>
    );
}
