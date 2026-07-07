"use client";

import React, { useState, useEffect } from 'react';
import styles from '@/features/goals/styles/Goals.module.css';
import { Card } from '@/shared/ui/Card/Card';
import { Button } from '@/shared/ui/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';

interface Goal {
    id: string;
    name: string;
    current: number;
    total: number;
    color: string;
    tag: string;
    date: string;
    emoji?: string; // Optional custom emoji
}

// Preset color options matching HSL themes
const PRESET_COLORS = [
    { value: '#10b981', label: 'Verde (Prioritario)' },
    { value: '#3b82f6', label: 'Azul (Secundario)' },
    { value: '#8b5cf6', label: 'Púrpura' },
    { value: '#f59e0b', label: 'Naranja' },
    { value: '#f43f5e', label: 'Rosa' },
    { value: '#94a3b8', label: 'Gris' }
];

// Preset emojis for goals
const PRESET_EMOJIS = ['✈️', '🛡️', '🏠', '💻', '🎓', '🌴', '🚗', '💰', '🎯', '🚀'];

export default function GoalsPage() {

    // Core States
    const [goals, setGoals] = useState<Goal[]>([]);
    const [activeGoalId, setActiveGoalId] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');

    // Modals States
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isContributeModalOpen, setIsContributeModalOpen] = useState(false);
    
    // Add Goal Form States
    const [newName, setNewName] = useState('');
    const [newTotal, setNewTotal] = useState('');
    const [newCurrent, setNewCurrent] = useState('');
    const [newTag, setNewTag] = useState('Meta secundaria');
    const [newDate, setNewDate] = useState('Dic 2025');
    const [newEmoji, setNewEmoji] = useState('🎯');
    const [newColor, setNewColor] = useState('#3b82f6');
    const [isSaving, setIsSaving] = useState(false);

    // Contribute Savings Form States
    const [contributeAmount, setContributeAmount] = useState('');
    const [isContributing, setIsContributing] = useState(false);

    // Fetch data from API
    const fetchGoals = async () => {
        try {
            setIsLoading(true);
            const res = await fetch('/api/goals');
            if (res.ok) {
                const data = await res.json();
                // Add default emojis if they don't exist
                const parsedGoals = data.map((g: Goal, i: number) => ({
                    ...g,
                    emoji: g.emoji || (g.name.toLowerCase().includes('viaje') ? '✈️' : g.name.toLowerCase().includes('emergencia') ? '🛡️' : PRESET_EMOJIS[i % PRESET_EMOJIS.length])
                }));
                setGoals(parsedGoals);
                if (parsedGoals.length > 0 && !activeGoalId) {
                    setActiveGoalId(parsedGoals[0].id);
                }
            }
        } catch (error) {
            console.error("Failed to load goals:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchGoals();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Create Goal Handler
    const handleAddGoal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newName || !newTotal) return;

        try {
            setIsSaving(true);
            const response = await fetch('/api/goals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: newName,
                    current: Number(newCurrent) || 0,
                    total: Number(newTotal),
                    color: newColor,
                    tag: newTag,
                    date: newDate,
                    emoji: newEmoji
                })
            });

            if (response.ok) {
                const newCreatedGoal = await response.json();
                setIsAddModalOpen(false);
                // Reset form
                setNewName('');
                setNewTotal('');
                setNewCurrent('');
                setNewTag('Meta secundaria');
                setNewDate('Dic 2025');
                setNewEmoji('🎯');
                setNewColor('#3b82f6');
                
                // Refresh list and set active
                await fetchGoals();
                setActiveGoalId(newCreatedGoal.id);
            } else {
                const err = await response.json();
                alert(err.error || "Error al crear la meta");
            }
        } catch (error) {
            console.error("Error creating goal:", error);
            alert("Error de conexión al crear la meta");
        } finally {
            setIsSaving(false);
        }
    };

    // Contribute Savings Handler
    const handleContributeSavings = async (e: React.FormEvent) => {
        e.preventDefault();
        const activeGoal = goals.find(g => g.id === activeGoalId);
        if (!activeGoal || !contributeAmount) return;

        try {
            setIsContributing(true);
            const newCurrentVal = activeGoal.current + Number(contributeAmount);
            const response = await fetch('/api/goals', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: activeGoal.id,
                    current: newCurrentVal
                })
            });

            if (response.ok) {
                setIsContributeModalOpen(false);
                setContributeAmount('');
                // Refresh data
                await fetchGoals();
            } else {
                const err = await response.json();
                alert(err.error || "Error al aportar ahorros");
            }
        } catch (error) {
            console.error("Error contributing savings:", error);
            alert("Error de conexión al aportar ahorros");
        } finally {
            setIsContributing(false);
        }
    };

    // Calculate core metrics
    const totalGoalsCount = goals.length;
    const totalTargetAmount = goals.reduce((acc, g) => acc + g.total, 0);
    const totalSavedAmount = goals.reduce((acc, g) => acc + g.current, 0);
    const completedGoalsCount = goals.filter(g => g.current >= g.total).length;
    const activeGoalsCount = totalGoalsCount - completedGoalsCount;
    const overallSavedPct = totalTargetAmount > 0 ? Math.round((totalSavedAmount / totalTargetAmount) * 100) : 0;

    // Filter goals list
    const filteredGoals = goals.filter(g => {
        const matchesSearch = g.name.toLowerCase().includes(searchQuery.toLowerCase());
        const isCompleted = g.current >= g.total;
        if (statusFilter === 'active') return matchesSearch && !isCompleted;
        if (statusFilter === 'completed') return matchesSearch && isCompleted;
        return matchesSearch;
    });

    // Currently selected goal details
    const activeGoal = goals.find(g => g.id === activeGoalId) || goals[0];
    const activeGoalPct = activeGoal ? Math.min(Math.round((activeGoal.current / activeGoal.total) * 100), 100) : 0;
    const activeGoalRemaining = activeGoal ? Math.max(activeGoal.total - activeGoal.current, 0) : 0;

    // Donut math
    const radius = 48;
    const circumference = 2 * Math.PI * radius; // ~301.6
    const strokeDashoffset = circumference - (activeGoalPct / 100) * circumference;

    // Dynamic Chart Points Generation for active goal
    const chartPoints = activeGoal ? (() => {
        const points = [];
        const stepCurrent = activeGoal.current / 6;
        for (let i = 0; i < 7; i++) {
            const val = stepCurrent * i;
            const y = 170 - (val / Math.max(activeGoal.total, 1)) * 140;
            const x = i * 58;
            points.push({ x, y });
        }
        return points;
    })() : [];

    const polylinePointsString = chartPoints.map(p => `${p.x},${p.y}`).join(' ');
    
    // Projections for active goal chart
    const projectionPoints = activeGoal ? (() => {
        const points = [];
        const lastRealPoint = chartPoints[chartPoints.length - 1];
        const stepRemaining = activeGoalRemaining / 5;
        for (let i = 0; i <= 5; i++) {
            const val = activeGoal.current + stepRemaining * i;
            const y = 170 - (val / Math.max(activeGoal.total, 1)) * 140;
            const x = lastRealPoint.x + i * 58;
            points.push({ x, y });
        }
        return points;
    })() : [];
    
    const polylineProjectionString = projectionPoints.map(p => `${p.x},${p.y}`).join(' ');

    return (
        <div className={styles.container}>
            {/* Header */}
            <header className={styles.header}>
                <div className={styles.titleGroup}>
                    <h1>Metas de Ahorro</h1>
                    <p>Alcanza tus objetivos financieros y construye tu futuro.</p>
                </div>
                <div className={styles.headerActions}>
                    <Button variant="primary" onClick={() => setIsAddModalOpen(true)} icon={
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" x2="12" y1="5" y2="19"/>
                            <line x1="5" x2="19" y1="12" y2="12"/>
                        </svg>
                    }>
                        Nueva meta
                    </Button>
                </div>
            </header>

            {/* Metrics cards grid */}
            <div className={styles.metasMetricsGrid}>
                {/* Total goals count */}
                <Card className={styles.metasMetricCard}>
                    <div className={styles.metasMetricTop}>
                        <span className={styles.metasMetricLabel}>Total metas</span>
                        <div className={styles.metasMetricIcon} style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
                            </svg>
                        </div>
                    </div>
                    <div className={styles.metasMetricValue}>{totalGoalsCount}</div>
                    <div className={styles.metasMetricSub}>activas</div>
                </Card>

                {/* Total Target Amount */}
                <Card className={styles.metasMetricCard}>
                    <div className={styles.metasMetricTop}>
                        <span className={styles.metasMetricLabel}>Monto objetivo total</span>
                        <div className={styles.metasMetricIcon} style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>
                            </svg>
                        </div>
                    </div>
                    <div className={styles.metasMetricValue}>${totalTargetAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                    <div className={styles.metasMetricSub}>en todas tus metas</div>
                </Card>

                {/* Total Saved Amount */}
                <Card className={styles.metasMetricCard}>
                    <div className={styles.metasMetricTop}>
                        <span className={styles.metasMetricLabel}>Ahorrado total</span>
                        <div className={styles.metasMetricIcon} style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M19 7H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
                                <path d="M16 3v4M8 3v4"/><circle cx="12" cy="13" r="2"/>
                            </svg>
                        </div>
                    </div>
                    <div className={styles.metasMetricValue}>${totalSavedAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                    <div className={styles.metasMetricSub}>{overallSavedPct}% del total</div>
                </Card>

                {/* Completed Goals Count */}
                <Card className={styles.metasMetricCard}>
                    <div className={styles.metasMetricTop}>
                        <span className={styles.metasMetricLabel}>Completadas</span>
                        <div className={styles.metasMetricIcon} style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>
                            </svg>
                        </div>
                    </div>
                    <div className={styles.metasMetricValue}>{completedGoalsCount}</div>
                    <div className={styles.metasMetricSub}>{completedGoalsCount === 1 ? 'meta completada' : 'metas completadas'}</div>
                </Card>

                {/* Active Goals Count */}
                <Card className={styles.metasMetricCard}>
                    <div className={styles.metasMetricTop}>
                        <span className={styles.metasMetricLabel}>Por completar</span>
                        <div className={styles.metasMetricIcon} style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                            </svg>
                        </div>
                    </div>
                    <div className={styles.metasMetricValue}>{activeGoalsCount}</div>
                    <div className={styles.metasMetricSub}>metas activas</div>
                </Card>
            </div>

            {/* Layout grid */}
            <div className={styles.metasMainGrid}>
                {/* Left Panel: Goals List */}
                <Card className={styles.metasListPanel}>
                    <div className={styles.metasListHeader}>
                        <h2 className={styles.metasListTitle}>Todas las metas</h2>
                        <div className={styles.metasSearchRow}>
                            <div className={styles.metasSearchBox}>
                                <svg className={styles.metasSearchIcon} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/>
                                </svg>
                                <input
                                    type="text"
                                    className={styles.metasSearchInput}
                                    placeholder="Buscar meta..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            
                            <select
                                className={styles.metasFilterBtn}
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'completed')}
                            >
                                <option value="all">Todas</option>
                                <option value="active">Activas</option>
                                <option value="completed">Completadas</option>
                            </select>
                        </div>
                    </div>

                    {isLoading && goals.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Cargando metas...</div>
                    ) : filteredGoals.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>No se encontraron metas.</div>
                    ) : (
                        <ul className={styles.metasListItems}>
                            {filteredGoals.map((g) => {
                                const pct = Math.min(Math.round((g.current / g.total) * 100), 100);
                                const isSelected = g.id === activeGoalId;
                                
                                return (
                                    <li
                                        key={g.id}
                                        className={`${styles.metaListItem} ${isSelected ? styles.metaListItemActive : ''}`}
                                        onClick={() => setActiveGoalId(g.id)}
                                    >
                                        <div className={styles.metaItemIcon} style={{ background: `${g.color}20` }}>
                                            {g.emoji || '🎯'}
                                        </div>
                                        
                                        <div className={styles.metaItemBody}>
                                            <div className={styles.metaItemTop}>
                                                <span className={styles.metaItemName}>{g.name}</span>
                                                <span className={styles.metaItemAmounts}>
                                                    ${g.current.toLocaleString('en-US', { maximumFractionDigits: 0 })} / ${g.total.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                                                </span>
                                            </div>
                                            
                                            {g.tag && (
                                                <div className={styles.metaItemPriority} style={{ color: g.color }}>
                                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                                                    </svg>
                                                    {g.tag}
                                                </div>
                                            )}
                                            
                                            <div className={styles.metaItemProgressRow}>
                                                <div className={styles.metaItemTrack}>
                                                    <div className={styles.metaItemFill} style={{ width: `${pct}%`, background: g.color }}></div>
                                                </div>
                                                <span className={styles.metaItemPct}>{pct}%</span>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <div className={styles.addMetaRow} onClick={() => setIsAddModalOpen(true)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/>
                        </svg>
                        Nueva meta
                    </div>
                </Card>

                {/* Right Panel: Active Goal Details */}
                {activeGoal ? (
                    <div className={styles.metaDetailPanel}>
                        {/* Detail Header / Stats */}
                        <Card className={styles.metaDetailCard}>
                            <div className={styles.metaDetailHeader}>
                                <div className={styles.metaDetailTitleGroup}>
                                    <div className={styles.metaDetailIcon} style={{ background: `${activeGoal.color}20` }}>
                                        {activeGoal.emoji || '🎯'}
                                    </div>
                                    <div className={styles.metaDetailText}>
                                        <h2>{activeGoal.name}</h2>
                                        <p>Meta planificada para completarse en {activeGoal.date}.</p>
                                        <div>
                                            <span className={styles.metaPriorityBadge} style={{ background: `${activeGoal.color}18`, color: activeGoal.color }}>
                                                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                                                </svg>
                                                {activeGoal.tag}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className={styles.metaDetailActions}>
                                    <Button variant="secondary" onClick={() => setIsContributeModalOpen(true)} className={styles.btnEditMeta}>
                                        Aportar ahorro
                                    </Button>
                                    <button className={styles.btnDotsMeta} aria-label="Más opciones">•••</button>
                                </div>
                            </div>

                            {/* Donut and major stats */}
                            <div className={styles.metaDetailBody}>
                                <div className={styles.metaStatGroup}>
                                    <span className={styles.metaStatLabel}>Ahorrado</span>
                                    <span className={styles.metaStatValue} style={{ color: activeGoal.color }}>
                                        ${activeGoal.current.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>

                                <div className={styles.metaDonutWrap}>
                                    <svg className={styles.metaDonutSvg} viewBox="0 0 120 120">
                                        {/* Background ring */}
                                        <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="12"/>
                                        {/* Progress ring */}
                                        <circle
                                            cx="60"
                                            cy="60"
                                            r={radius}
                                            fill="none"
                                            stroke={activeGoal.color}
                                            strokeWidth="12"
                                            strokeDasharray={`${circumference} ${circumference}`}
                                            strokeDashoffset={strokeDashoffset}
                                            strokeLinecap="round"
                                            transform="rotate(-90 60 60)"
                                        />
                                    </svg>
                                    <div className={styles.metaDonutCenter}>
                                        <span className={styles.metaDonutPct}>{activeGoalPct}%</span>
                                        <span className={styles.metaDonutLabel}>Completado</span>
                                    </div>
                                </div>

                                <div className={styles.metaStatGroup} style={{ alignItems: 'flex-end' }}>
                                    <span className={styles.metaStatLabel}>Faltante</span>
                                    <span className={`${styles.metaStatValue} ${styles.metaStatValueNeutral}`}>
                                        ${activeGoalRemaining.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                            </div>

                            {/* Info grid details */}
                            <div className={styles.metaInfoGrid}>
                                <div className={styles.metaInfoItem}>
                                    <span className={styles.metaInfoLabel}>Monto objetivo</span>
                                    <span className={styles.metaInfoValue}>${activeGoal.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className={styles.metaInfoItem}>
                                    <span className={styles.metaInfoLabel}>Fecha objetivo</span>
                                    <span className={styles.metaInfoValue}>{activeGoal.date}</span>
                                </div>
                                <div className={styles.metaInfoItem}>
                                    <span className={styles.metaInfoLabel}>Ahorro mensual</span>
                                    <span className={styles.metaInfoValue}>
                                        ${Math.round(activeGoalRemaining / 12).toLocaleString('en-US')}.00
                                    </span>
                                </div>
                                <div className={styles.metaInfoItem}>
                                    <span className={styles.metaInfoLabel}>Creada el</span>
                                    <span className={styles.metaInfoValue}>15 abr 2024</span>
                                </div>
                            </div>
                        </Card>

                        {/* Progress Line Chart */}
                        <Card className={styles.metaChartCard}>
                            <div className={styles.metaChartHeader}>
                                <span className={styles.metaChartTitle}>Progreso de ahorro</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    <div className={styles.metaChartLegend}>
                                        <div className={styles.metaChartLegendItem}>
                                            <span className={styles.legendDotSolid} style={{ backgroundColor: activeGoal.color }}></span>
                                            Ahorrado
                                        </div>
                                        <div className={styles.metaChartLegendItem}>
                                            <span className={styles.legendDotDashed}></span>
                                            Proyección
                                        </div>
                                    </div>
                                    <div className={styles.metaPeriodSelect}>
                                        Este año
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <polyline points="6 9 12 15 18 9"/>
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.metaChartArea}>
                                <svg className={styles.metaChartSvg} viewBox="0 0 700 180" preserveAspectRatio="none">
                                    {/* Grid lines horizontales */}
                                    <line x1="0" y1="0"   x2="700" y2="0"   stroke="rgba(255,255,255,0.04)" strokeWidth="1"/>
                                    <line x1="0" y1="36"  x2="700" y2="36"  stroke="rgba(255,255,255,0.04)" strokeWidth="1"/>
                                    <line x1="0" y1="72"  x2="700" y2="72"  stroke="rgba(255,255,255,0.04)" strokeWidth="1"/>
                                    <line x1="0" y1="108" x2="700" y2="108" stroke="rgba(255,255,255,0.04)" strokeWidth="1"/>
                                    <line x1="0" y1="144" x2="700" y2="144" stroke="rgba(255,255,255,0.04)" strokeWidth="1"/>
                                    <line x1="0" y1="180" x2="700" y2="180" stroke="rgba(255,255,255,0.04)" strokeWidth="1"/>

                                    <defs>
                                        <linearGradient id="goalGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor={activeGoal.color} stopOpacity="0.12"/>
                                            <stop offset="100%" stopColor={activeGoal.color} stopOpacity="0"/>
                                        </linearGradient>
                                    </defs>
                                    
                                    {/* Area shading under curve */}
                                    {chartPoints.length > 0 && (
                                        <path
                                            d={`M0,180 L${polylinePointsString} L${chartPoints[chartPoints.length - 1].x},180 Z`}
                                            fill="url(#goalGrad)"
                                        />
                                    )}

                                    {/* Line: Saved real progression */}
                                    <polyline
                                        points={polylinePointsString}
                                        fill="none"
                                        stroke={activeGoal.color}
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />

                                    {/* Points on real line */}
                                    {chartPoints.map((pt, index) => (
                                        <circle
                                            key={index}
                                            cx={pt.x}
                                            cy={pt.y}
                                            r="4.5"
                                            fill="#1e293b"
                                            stroke={activeGoal.color}
                                            strokeWidth="2"
                                        />
                                    ))}

                                    {/* Dotted Line: Projection */}
                                    {projectionPoints.length > 0 && (
                                        <polyline
                                            points={polylineProjectionString}
                                            fill="none"
                                            stroke="#94a3b8"
                                            strokeWidth="2"
                                            strokeDasharray="6 5"
                                            strokeLinecap="round"
                                        />
                                    )}
                                </svg>

                                {/* Y-axis Labels */}
                                <div style={{ position: 'absolute', left: '-2px', top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '10px', color: '#94a3b8', fontWeight: 500, pointerEvents: 'none' }}>
                                    <span>${activeGoal.total >= 1000 ? `${Math.round(activeGoal.total / 1000)}k` : activeGoal.total}</span>
                                    <span>${Math.round(activeGoal.total * 0.8) >= 1000 ? `${Math.round(activeGoal.total * 0.8 / 1000)}k` : Math.round(activeGoal.total * 0.8)}</span>
                                    <span>${Math.round(activeGoal.total * 0.6) >= 1000 ? `${Math.round(activeGoal.total * 0.6 / 1000)}k` : Math.round(activeGoal.total * 0.6)}</span>
                                    <span>${Math.round(activeGoal.total * 0.4) >= 1000 ? `${Math.round(activeGoal.total * 0.4 / 1000)}k` : Math.round(activeGoal.total * 0.4)}</span>
                                    <span>${Math.round(activeGoal.total * 0.2) >= 1000 ? `${Math.round(activeGoal.total * 0.2 / 1000)}k` : Math.round(activeGoal.total * 0.2)}</span>
                                    <span>$0</span>
                                </div>
                            </div>

                            {/* X-axis labels */}
                            <div className={styles.metaChartXAxis} style={{ paddingLeft: '14px' }}>
                                <span>Ene</span><span>Feb</span><span>Mar</span><span>Abr</span>
                                <span>May</span><span>Jun</span><span>Jul</span><span>Ago</span>
                                <span>Sep</span><span>Oct</span><span>Nov</span><span>Dic</span>
                            </div>
                        </Card>

                        {/* Recent Activity + Tips */}
                        <div className={styles.metaBottomGrid}>
                            {/* Activity */}
                            <Card className={styles.metaBottomCard}>
                                <div className={styles.metaBottomHeader}>
                                    <span className={styles.metaBottomTitle}>Actividad reciente</span>
                                </div>
                                <div className={styles.metaActivityList}>
                                    <div className={styles.metaActivityItem}>
                                        <div className={styles.metaActivityIcon} style={{ background: 'rgba(16, 185, 129, 0.15)' }}>
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                                                <rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>
                                            </svg>
                                        </div>
                                        <div className={styles.metaActivityBody}>
                                            <div className={styles.metaActivityName}>Aporte de ahorro manual</div>
                                            <div className={styles.metaActivitySub}>Último aporte</div>
                                        </div>
                                        <div>
                                            <div className={styles.metaActivityAmount} style={{ color: '#10b981' }}>+${activeGoal.current > 300 ? '300.00' : activeGoal.current.toFixed(2)}</div>
                                        </div>
                                    </div>
                                    <div className={styles.metaActivityItem}>
                                        <div className={styles.metaActivityIcon} style={{ background: 'rgba(59, 130, 246, 0.15)' }}>
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                            </svg>
                                        </div>
                                        <div className={styles.metaActivityBody}>
                                            <div className={styles.metaActivityName}>Creación de la meta</div>
                                            <div className={styles.metaActivitySub}>Creada originalmente</div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '11px', color: '#94a3b8' }}>15 abr 2024</div>
                                        </div>
                                    </div>
                                </div>
                                <span className={styles.metaSeeAll}>Ver toda la actividad</span>
                            </Card>

                            {/* Tips */}
                            <Card className={styles.metaBottomCard}>
                                <div className={styles.metaBottomHeader}>
                                    <span className={styles.metaBottomTitle}>Consejos para alcanzar tu meta</span>
                                </div>
                                <div className={styles.metaTipsList}>
                                    <div className={styles.metaTipItem}>
                                        <div className={styles.metaTipIcon} style={{ background: 'rgba(16, 185, 129, 0.15)' }}>🎯</div>
                                        <p className={styles.metaTipText}>
                                            {activeGoalPct > 50 
                                                ? '¡Has superado la mitad del camino! Continúa con este excelente ritmo.' 
                                                : 'Ahorrar consistentemente todos los meses es la clave para llegar a la meta.'}
                                        </p>
                                    </div>
                                    <div className={styles.metaTipItem}>
                                        <div className={styles.metaTipIcon} style={{ background: 'rgba(245, 158, 11, 0.15)' }}>💡</div>
                                        <p className={styles.metaTipText}>
                                            Considera programar transferencias automáticas para simplificar y asegurar tu ahorro.
                                        </p>
                                    </div>
                                    <div className={styles.metaTipItem}>
                                        <div className={styles.metaTipIcon} style={{ background: 'rgba(244, 63, 94, 0.15)' }}>📊</div>
                                        <p className={styles.metaTipText}>
                                            Revisa tus presupuestos de ocio para ver si puedes redireccionar excedentes a esta meta.
                                        </p>
                                    </div>
                                </div>
                                <span className={styles.metaSeeAll}>Ver más consejos</span>
                            </Card>
                        </div>
                    </div>
                ) : (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>No hay ninguna meta seleccionada.</div>
                )}
            </div>

            {/* Modal: Add savings goal */}
            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Nueva Meta de Ahorro">
                <form onSubmit={handleAddGoal} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label htmlFor="name">Nombre del objetivo</label>
                        <input
                            type="text"
                            id="name"
                            className={styles.input}
                            placeholder="Ej. Viaje a Japón, Fondo de emergencia, Auto"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            required
                        />
                    </div>

                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label htmlFor="total">Monto objetivo total</label>
                            <input
                                type="number"
                                id="total"
                                className={styles.input}
                                placeholder="Ej. 5000"
                                min="1"
                                step="any"
                                value={newTotal}
                                onChange={(e) => setNewTotal(e.target.value)}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="current">Monto ahorrado inicial</label>
                            <input
                                type="number"
                                id="current"
                                className={styles.input}
                                placeholder="Ej. 0"
                                min="0"
                                step="any"
                                value={newCurrent}
                                onChange={(e) => setNewCurrent(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label htmlFor="tag">Prioridad / Etiqueta</label>
                            <select
                                id="tag"
                                className={styles.input}
                                value={newTag}
                                onChange={(e) => setNewTag(e.target.value)}
                            >
                                <option value="Meta prioritaria">Meta prioritaria (Estrella)</option>
                                <option value="Meta secundaria">Meta secundaria</option>
                                <option value="Largo plazo">Largo plazo</option>
                            </select>
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="date">Fecha objetivo</label>
                            <input
                                type="text"
                                id="date"
                                className={styles.input}
                                placeholder="Ej. Dic 2025 o May 2026"
                                value={newDate}
                                onChange={(e) => setNewDate(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Icono / Emoji</label>
                        <div className={styles.emojiPresets}>
                            {PRESET_EMOJIS.map((e) => (
                                <button
                                    key={e}
                                    type="button"
                                    className={`${styles.emojiOption} ${newEmoji === e ? styles.emojiOptionActive : ''}`}
                                    onClick={() => setNewEmoji(e)}
                                    aria-label={`Seleccionar emoji ${e}`}
                                >
                                    {e}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Color representativo</label>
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
                        <Button type="button" variant="secondary" onClick={() => setIsAddModalOpen(false)} disabled={isSaving}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="primary" isLoading={isSaving}>
                            Crear meta
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal: Contribute savings */}
            <Modal isOpen={isContributeModalOpen} onClose={() => setIsContributeModalOpen(false)} title="Aportar ahorros">
                <form onSubmit={handleContributeSavings} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label htmlFor="contributeAmount">Monto a aportar</label>
                        <input
                            type="number"
                            id="contributeAmount"
                            className={styles.input}
                            placeholder="Ej. 300"
                            min="1"
                            step="any"
                            value={contributeAmount}
                            onChange={(e) => setContributeAmount(e.target.value)}
                            required
                            autoFocus
                        />
                        <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '0.25rem' }}>
                            Este monto se sumará al saldo actual de la meta.
                        </p>
                    </div>

                    <div className={styles.formActions}>
                        <Button type="button" variant="secondary" onClick={() => setIsContributeModalOpen(false)} disabled={isContributing}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="primary" isLoading={isContributing}>
                            Confirmar aporte
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
