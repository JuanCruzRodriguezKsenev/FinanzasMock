"use client";

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import styles from '@/features/budgets/styles/Budgets.module.css';
import { Card } from '@/shared/ui/Card/Card';
import { Button } from '@/shared/ui/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';

interface Budget {
    id: string;
    label: string;
    used: number;
    limit: number;
    color: string;
}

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

// Preset colors matching design guidelines
const PRESET_COLORS = [
    { value: '#0a52f5', label: 'Azul' },
    { value: '#10b981', label: 'Verde' },
    { value: '#f59e0b', label: 'Naranja' },
    { value: '#8b5cf6', label: 'Púrpura' },
    { value: '#f43f5e', label: 'Rosa' },
    { value: '#94a3b8', label: 'Gris' }
];

// Helper to determine icon info for category
const getCategoryIconInfo = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes('vivienda') || l.includes('casa') || l.includes('hogar')) {
        return { icon: '🏠', bg: 'rgba(10, 82, 245, 0.1)', color: '#0a52f5' };
    }
    if (l.includes('aliment') || l.includes('super') || l.includes('comida') || l.includes('restaurante')) {
        return { icon: '🛒', bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981' };
    }
    if (l.includes('transporte') || l.includes('uber') || l.includes('gasolin') || l.includes('auto') || l.includes('coche') || l.includes('viaje')) {
        return { icon: '🚗', bg: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' };
    }
    if (l.includes('entretenimiento') || l.includes('netflix') || l.includes('cine') || l.includes('spotify') || l.includes('ocio') || l.includes('diversion')) {
        return { icon: '🎬', bg: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' };
    }
    if (l.includes('educa') || l.includes('coleg') || l.includes('curso') || l.includes('universidad')) {
        return { icon: '🎓', bg: 'rgba(245, 158, 11, 0.15)', color: '#d97706' };
    }
    if (l.includes('compra') || l.includes('amazon') || l.includes('ropa') || l.includes('regalo')) {
        return { icon: '🛍️', bg: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e' };
    }
    if (l.includes('ahorro') || l.includes('inversion')) {
        return { icon: '🏦', bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981' };
    }
    return { icon: '🏷️', bg: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8' };
};

export default function BudgetsPage({ params }: { params: Promise<{ lang: string }> }) {
    const { lang } = use(params);

    // State variables
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newLabel, setNewLabel] = useState('');
    const [newLimit, setNewLimit] = useState('');
    const [newColor, setNewColor] = useState('#0a52f5');
    const [isSaving, setIsSaving] = useState(false);

    // Fetch data from APIs
    const fetchData = async () => {
        try {
            setIsLoading(true);
            const [budgetsRes, transactionsRes] = await Promise.all([
                fetch('/api/budgets'),
                fetch('/api/transactions?limit=7')
            ]);
            
            if (budgetsRes.ok) {
                const budgetsData = await budgetsRes.json();
                setBudgets(budgetsData);
            }
            if (transactionsRes.ok) {
                const transactionsData = await transactionsRes.json();
                setTransactions(transactionsData);
            }
        } catch (error) {
            console.error("Failed to load budgets data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchData();
    }, []);

    // Add budget handler
    const handleAddBudget = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newLabel || !newLimit) return;
        
        try {
            setIsSaving(true);
            const response = await fetch('/api/budgets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    label: newLabel,
                    limit: Number(newLimit),
                    used: 0,
                    color: newColor
                })
            });

            if (response.ok) {
                // Reset form and close modal
                setNewLabel('');
                setNewLimit('');
                setNewColor('#0a52f5');
                setIsModalOpen(false);
                // Refresh list
                await fetchData();
            } else {
                const err = await response.json();
                alert(err.error || "Error al crear el presupuesto");
            }
        } catch (error) {
            console.error("Failed to create budget:", error);
            alert("Error de conexión al crear el presupuesto");
        } finally {
            setIsSaving(false);
        }
    };

    // Calculate summary statistics
    const totalLimit = budgets.reduce((acc, b) => acc + b.limit, 0);
    const totalUsed = budgets.reduce((acc, b) => acc + b.used, 0);
    const totalAvailable = totalLimit - totalUsed;
    const usedPct = totalLimit > 0 ? Math.round((totalUsed / totalLimit) * 100) : 0;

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
            <header className={styles.header}>
                <div className={styles.titleGroup}>
                    <h1>Presupuestos</h1>
                    <p>Planifica, asigna y controla tus gastos mensuales.</p>
                </div>
                <div className={styles.headerActions}>
                    <Button variant="secondary" onClick={() => window.print()} icon={
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="7 10 12 15 17 10"/>
                            <line x1="12" x2="12" y1="15" y2="3"/>
                        </svg>
                    }>
                        Exportar
                    </Button>
                    <Button variant="primary" onClick={() => setIsModalOpen(true)} icon={
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" x2="12" y1="5" y2="19"/>
                            <line x1="5" x2="19" y1="12" y2="12"/>
                        </svg>
                    }>
                        Nuevo presupuesto
                    </Button>
                </div>
            </header>

            {/* Month Selector */}
            <div className={styles.monthSelector}>
                <div className={styles.monthDropdown}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect width="18" height="18" x="3" y="4" rx="2"/>
                        <line x1="16" x2="16" y1="2" y2="6"/>
                        <line x1="8" x2="8" y1="2" y2="6"/>
                        <line x1="3" x2="21" y1="10" y2="10"/>
                    </svg>
                    <span>{capitalizedMonth}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="6 9 12 15 18 9"/>
                    </svg>
                </div>
                <button className={styles.monthNavBtn} aria-label="Mes anterior">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="15 18 9 12 15 6"/>
                    </svg>
                </button>
                <button className={styles.monthNavBtn} aria-label="Mes siguiente">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6"/>
                    </svg>
                </button>
            </div>

            {/* Summary metrics */}
            <div className={styles.summaryGrid}>
                {/* Main Summary Card */}
                <Card className={styles.summaryCard}>
                    <div className={styles.summaryCardHeader}>
                        <span className={styles.summaryCardTitle}>Resumen de {now.toLocaleString('es-ES', { month: 'long' })}</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>
                        </svg>
                    </div>
                    <div className={styles.summaryMainValues}>
                        <div>
                            <div className={styles.summarySublabel}>Gastado</div>
                            <div className={styles.summaryBigval}>${totalUsed.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        </div>
                        <div>
                            <div className={styles.summarySublabel}>Presupuestado</div>
                            <div className={styles.summaryBigval}>${totalLimit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        </div>
                    </div>
                    <div className={styles.summaryProgressTrack}>
                        <div className={styles.summaryProgressFill} style={{ width: `${Math.min(usedPct, 100)}%`, backgroundColor: usedPct > 100 ? '#f43f5e' : '#0a52f5' }}></div>
                    </div>
                    <div className={styles.summaryPctLabel}>
                        <span className={styles.pctBold} style={{ color: usedPct > 100 ? '#f43f5e' : '#3b82f6' }}>{usedPct}%</span> del presupuesto utilizado
                    </div>
                </Card>

                {/* Available Card */}
                <MetricCard
                    label="Disponible"
                    value={`$${Math.max(totalAvailable, 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    count={`${totalLimit > 0 ? Math.max(Math.round((totalAvailable / totalLimit) * 100), 0) : 0}% del presupuesto disponible`}
                    icon={
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>
                        </svg>
                    }
                    isDanger={totalAvailable < 0}
                    className={styles.summaryCard}
                />

                {/* Left to assign */}
                <MetricCard
                    label="Por asignar"
                    value="$0.00"
                    count="0% sin asignar"
                    icon={
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="14" y1="18" y2="18"/>
                        </svg>
                    }
                    className={styles.summaryCard}
                />

                {/* Remaining days */}
                <MetricCard
                    label="Días restantes"
                    value={`${remainingDays} ${remainingDays === 1 ? 'día' : 'días'}`}
                    count={`de ${totalDaysInMonth} días del mes`}
                    icon={
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect width="18" height="18" x="3" y="4" rx="2"/>
                            <line x1="16" x2="16" y1="2" y2="6"/>
                            <line x1="8" x2="8" y1="2" y2="6"/>
                            <line x1="3" x2="21" y1="10" y2="10"/>
                        </svg>
                    }
                    className={styles.summaryCard}
                />
            </div>

            {/* Main grid */}
            <div className={styles.budgetMainGrid}>
                {/* Categories Table */}
                <Card className={styles.categoriesCard} noPadding>
                    <div className={styles.widgetHeader}>
                        <h2 className={styles.widgetTitle}>Categorías</h2>
                        <span className={styles.widgetLink} onClick={() => setIsModalOpen(true)}>Editar presupuesto</span>
                    </div>

                    {isLoading ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Cargando presupuestos...</div>
                    ) : budgets.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>No hay presupuestos creados aún.</div>
                    ) : (
                        <table className={styles.catTable}>
                            <thead>
                                <tr>
                                    <th>Categoría</th>
                                    <th>Presupuestado</th>
                                    <th className={styles.catProgressCell}>Progreso</th>
                                    <th>Gastado</th>
                                    <th>Disponible</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {budgets.map((b) => {
                                    const iconInfo = getCategoryIconInfo(b.label);
                                    const pct = b.limit > 0 ? Math.round((b.used / b.limit) * 100) : 0;
                                    const diff = b.limit - b.used;
                                    const isOverspent = b.used > b.limit;
                                    const diffPct = b.limit > 0 ? Math.round((Math.abs(diff) / b.limit) * 100) : 0;
                                    
                                    return (
                                        <tr key={b.id}>
                                            <td>
                                                <div className={styles.catCell}>
                                                    <div className={styles.catIconCircle} style={{ background: iconInfo.bg }}>
                                                        <span style={{ fontSize: '15px' }}>{iconInfo.icon}</span>
                                                    </div>
                                                    <span className={styles.catName}>{b.label}</span>
                                                </div>
                                            </td>
                                            <td className={styles.catBudget}>${b.limit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                            <td className={styles.catProgressCell}>
                                                <div className={styles.catProgressTrack}>
                                                    <div className={styles.catProgressFill} style={{ width: `${Math.min(pct, 100)}%`, background: b.color || '#3b82f6' }}></div>
                                                </div>
                                            </td>
                                            <td className={styles.catSpent}>
                                                <div>${b.used.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                <div className={`${styles.catPct} ${isOverspent ? styles.overspent : ''}`}>{pct}%</div>
                                            </td>
                                            <td className={`${styles.catAvailable} ${isOverspent ? styles.negative : styles.positive}`}>
                                                <div>{isOverspent ? '-' : ''}${Math.abs(diff).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                <div className={styles.catPct}>{diffPct}%</div>
                                            </td>
                                            <td className={styles.catArrow}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                                                    <polyline points="9 18 15 12 9 6"/>
                                                </svg>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                    
                    <div className={styles.addCatRow} onClick={() => setIsModalOpen(true)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/>
                        </svg>
                        Agregar categoría
                    </div>
                </Card>

                {/* Recent Transactions Column */}
                <Card className={styles.glassCard}>
                    <div className={styles.widgetHeader}>
                        <h2 className={styles.widgetTitle}>Transacciones recientes</h2>
                        <Link href={`/${lang}/transacciones`} className={styles.widgetLink}>Ver todas</Link>
                    </div>

                    {isLoading ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Cargando transacciones...</div>
                    ) : transactions.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>No hay transacciones registradas.</div>
                    ) : (
                        <table className={styles.recentTxnTable}>
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Descripción</th>
                                    <th>Categoría</th>
                                    <th style={{ textAlign: 'right' }}>Monto</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((t) => {
                                    const isExpense = t.type === 'expense';
                                    
                                    return (
                                        <tr key={t.id}>
                                            <td className={styles.rtxnDate}>{t.date}</td>
                                            <td>
                                                <div className={styles.rtxnCell}>
                                                    <div className={styles.rtxnIcon} style={{ background: t.categoryIconBg || 'rgba(255,255,255,0.05)' }}>
                                                        <span style={{ fontSize: '13px' }}>{t.categoryIcon || '💸'}</span>
                                                    </div>
                                                    <span>{t.description}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={styles.rtxnBadge} style={{ background: t.categoryIconBg || 'rgba(255,255,255,0.05)', color: t.categoryIconColor || '#ffffff' }}>
                                                    {t.category}
                                                </span>
                                            </td>
                                            <td className={`${styles.rtxnAmount} ${isExpense ? styles.minus : styles.plus}`}>
                                                {isExpense ? '-' : '+'}${Math.abs(t.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}

                    <Link href={`/${lang}/transacciones`} className={styles.verTodasBtn}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/>
                        </svg>
                        Ver todas las transacciones
                    </Link>
                </Card>
            </div>

            {/* Banner Tip */}
            <div className={styles.tipBanner}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>
                </svg>
                {totalAvailable >= 0 ? (
                    <span>Consejo: Estás por debajo de tu presupuesto en <strong style={{ color: '#10b981' }}>${totalAvailable.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>. ¡Vas por buen camino!</span>
                ) : (
                    <span>Consejo: Has excedido tu presupuesto mensual por <strong style={{ color: '#f43f5e' }}>${Math.abs(totalAvailable).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>. Considera reducir gastos no esenciales.</span>
                )}
            </div>

            {/* Add Budget Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Presupuesto">
                <form onSubmit={handleAddBudget} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label htmlFor="label">Nombre de la Categoría</label>
                        <input
                            type="text"
                            id="label"
                            className={styles.input}
                            placeholder="Ej. Alimentación, Transporte, Servicios"
                            value={newLabel}
                            onChange={(e) => setNewLabel(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div className={styles.formGroup}>
                        <label htmlFor="limit">Monto Límite (Mensual)</label>
                        <input
                            type="number"
                            id="limit"
                            className={styles.input}
                            placeholder="Ej. 1000"
                            min="0"
                            step="any"
                            value={newLimit}
                            onChange={(e) => setNewLimit(e.target.value)}
                            required
                        />
                    </div>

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

                    <div className={styles.formActions}>
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSaving}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="primary" isLoading={isSaving}>
                            Crear presupuesto
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
