"use client";

import React, { useState } from 'react';
import styles from '@/features/goals/components/Goals.module.css';
import { Card } from '@/shared/ui/display/Card/Card';
import { Button } from '@/shared/ui/forms/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';
import { Header } from '@/shared/ui/layout/Header/Header';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { MetricsSection } from '@/shared/ui/layout/MetricsSection/MetricsSection';
import { SearchInput } from '@/shared/ui/controls/SearchInput/SearchInput';
import { SelectFilter } from '@/shared/ui/controls/SelectFilter/SelectFilter';
import { FormInput } from '@/shared/ui/forms/Form/FormInput';
import { FormSelect } from '@/shared/ui/forms/Form/FormSelect';
import { FormActions } from '@/shared/ui/forms/Form/FormActions';
import { ProgressBar } from '@/shared/ui/display/ProgressBar/ProgressBar';
import { TipBanner } from '@/shared/ui/feedback/TipBanner/TipBanner';
import { Badge } from '@/shared/ui/display/Badge/Badge';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import { formatCurrency } from '@/shared/utils/format';
import { useToast } from '@/shared/ui/feedback/Toast/ToastContext';
import { createGoalAction, contributeToGoalAction } from '@/features/goals/actions';
import type { Goal } from '@/shared/db/db';
import dynamic from 'next/dynamic';

const GoalDonutChart = dynamic(() => import('./GoalDonutChart'), {
  ssr: false,
  loading: () => <div className={styles.donutLoading} />
});

const GoalAreaChart = dynamic(() => import('./GoalAreaChart'), {
  ssr: false,
  loading: () => <div className={styles.areaLoading} />
});

const PRESET_COLORS = [
    { value: '#10b981', label: 'Verde (Prioritario)' },
    { value: '#3b82f6', label: 'Azul (Secundario)' },
    { value: '#8b5cf6', label: 'Púrpura' },
    { value: '#f59e0b', label: 'Naranja' },
    { value: '#f43f5e', label: 'Rosa' },
    { value: '#94a3b8', label: 'Gris' }
];

const PRESET_EMOJIS = ['✈️', '🛡️', '🏠', '💻', '🎓', '🌴', '🚗', '💰', '🎯', '🚀'];

const getPriorityVariant = (tag: string) => {
    switch (tag?.toLowerCase()) {
        case 'meta prioritaria': return 'warning';
        case 'meta secundaria': return 'primary';
        case 'largo plazo': return 'purple';
        default:
            return 'neutral';
    }
};

const getPriorityColorVar = (tag: string) => {
    const variant = getPriorityVariant(tag);
    if (variant === 'primary') return 'var(--color-primary-text)';
    if (variant === 'neutral') return 'var(--text-muted)';
    return `var(--color-${variant}-text)`;
};

interface GoalsClientProps {
  initialGoals: Goal[];
}

export default function GoalsClient({ initialGoals }: GoalsClientProps) {
    const toast = useToast();

    // Map initial goals with defaults emojis if necessary
    const mappedInitialGoals = initialGoals.map((g, i) => ({
        ...g,
        emoji: g.emoji || (g.name.toLowerCase().includes('viaje') ? '✈️' : g.name.toLowerCase().includes('emergencia') ? '🛡️' : PRESET_EMOJIS[i % PRESET_EMOJIS.length])
    }));

    // Core States
    const [goals, setGoals] = useState<Goal[]>(mappedInitialGoals);
    const [activeGoalId, setActiveGoalId] = useState<string>(mappedInitialGoals[0]?.id || '');
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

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

    const handleAddGoal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newName || !newTotal) return;

        try {
            setIsSaving(true);
            const formData = new FormData();
            formData.append('name', newName);
            formData.append('current', newCurrent || '0');
            formData.append('total', newTotal);
            formData.append('color', newColor);
            formData.append('tag', newTag);
            formData.append('date', newDate);
            formData.append('emoji', newEmoji);

            const result = await createGoalAction(null, formData);

            if (result.isOk) {
                const createdGoal = {
                    ...result.value,
                    emoji: result.value.emoji || newEmoji
                };
                setGoals((prev) => [...prev, createdGoal]);
                setActiveGoalId(createdGoal.id);
                
                setIsAddModalOpen(false);
                setNewName('');
                setNewTotal('');
                setNewCurrent('');
                setNewTag('Meta secundaria');
                setNewDate('Dic 2025');
                setNewEmoji('🎯');
                setNewColor('#3b82f6');
                
                toast.show("¡Meta de ahorro creada con éxito!", "success");
            } else {
                toast.show(result.error.message || "Error al crear la meta", "error");
            }
        } catch (error) {
            console.error("Error creating goal:", error);
            toast.show("Error de conexión al crear la meta", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleContributeSavings = async (e: React.FormEvent) => {
        e.preventDefault();
        const activeGoal = goals.find(g => g.id === activeGoalId);
        if (!activeGoal || !contributeAmount) return;

        try {
            setIsContributing(true);
            const formData = new FormData();
            formData.append('id', activeGoal.id);
            formData.append('amount', contributeAmount);
            formData.append('currentTotal', String(activeGoal.current));

            const result = await contributeToGoalAction(null, formData);

            if (result.isOk) {
                const updatedGoal = {
                    ...result.value,
                    emoji: result.value.emoji || activeGoal.emoji
                };
                setGoals((prev) => prev.map(g => g.id === updatedGoal.id ? updatedGoal : g));
                setIsContributeModalOpen(false);
                setContributeAmount('');
                toast.show("¡Aporte registrado correctamente!", "success");
            } else {
                toast.show(result.error.message || "Error al aportar ahorros", "error");
            }
        } catch (error) {
            console.error("Error contributing savings:", error);
            toast.show("Error de conexión al aportar ahorros", "error");
        } finally {
            setIsContributing(false);
        }
    };

    // Calculate core metrics
    const totalGoalsCount = goals.length;
    const totalTargetAmount = goals.reduce((acc, g) => acc + g.total, 0);
    const totalSavedAmount = goals.reduce((acc, g) => acc + g.current, 0);
    const completedGoalsCount = goals.filter(g => g.total <= g.current).length;
    const activeGoalsCount = totalGoalsCount - completedGoalsCount;
    const overallSavedPct = totalTargetAmount > 0 ? Math.round((totalSavedAmount / totalTargetAmount) * 100) : 0;

    // Filter goals list
    const filteredGoals = goals.filter(g => {
        const matchesSearch = g.name.toLowerCase().includes(searchQuery.toLowerCase());
        const isCompleted = g.total <= g.current;
        if (statusFilter === 'active') return matchesSearch && !isCompleted;
        if (statusFilter === 'completed') return matchesSearch && isCompleted;
        return matchesSearch;
    });

    const activeGoal = goals.find(g => g.id === activeGoalId) || goals[0];
    const activeGoalPct = activeGoal ? Math.min(Math.round((activeGoal.current / activeGoal.total) * 100), 100) : 0;
    const activeGoalRemaining = activeGoal ? Math.max(activeGoal.total - activeGoal.current, 0) : 0;

    const headerActions = (
        <Button variant="primary" onClick={() => setIsAddModalOpen(true)} icon={
            <Icon name="plus" size={14} strokeWidth={2.5} />
        }>
            Nueva meta
        </Button>
    );

    const filterOptions = [
        { value: 'all', label: 'Todas' },
        { value: 'active', label: 'Activas' },
        { value: 'completed', label: 'Completadas' }
    ];

    return (
        <div className={styles.container}>
            {/* Header modular DRY centralizado */}
            <Header 
                greeting="Metas de Ahorro" 
                subtitle="Alcanza tus objetivos financieros y construye tu futuro." 
                actions={headerActions}
            />

            {/* Metrics Grid centralizado de Shared */}
            <MetricsSection isLoading={false} skeletonCount={5} allowVisibilityToggle={false}>
                <MetricCard
                    title="Total metas"
                    value={totalGoalsCount}
                    count="activas"
                    icon={<Icon name="target" size={18} />}
                    iconBg="rgba(59, 130, 246, 0.15)"
                    iconColor="#3b82f6"
                />
                <MetricCard
                    title="Monto objetivo total"
                    value={formatCurrency(totalTargetAmount)}
                    count="en todas tus metas"
                    icon={<Icon name="credit-card" size={18} />}
                    iconBg="rgba(16, 185, 129, 0.15)"
                    iconColor="#10b981"
                />
                <MetricCard
                    title="Ahorrado total"
                    value={formatCurrency(totalSavedAmount)}
                    count={`${overallSavedPct}% del total`}
                    icon={<Icon name="vault" size={18} />}
                    iconBg="rgba(139, 92, 246, 0.15)"
                    iconColor="#8b5cf6"
                />
                <MetricCard
                    title="Completadas"
                    value={completedGoalsCount}
                    count={completedGoalsCount === 1 ? 'meta completada' : 'metas completadas'}
                    icon={<Icon name="check-circle" size={18} />}
                    iconBg="rgba(16, 185, 129, 0.15)"
                    iconColor="#10b981"
                />
                <MetricCard
                    title="Por completar"
                    value={activeGoalsCount}
                    count="metas activas"
                    icon={<Icon name="clock" size={18} />}
                    iconBg="rgba(245, 158, 11, 0.15)"
                    iconColor="#f59e0b"
                />
            </MetricsSection>

            {/* Layout grid */}
            <div className={styles.metasMainGrid}>
                {/* Left Panel: Goals List */}
                <Card className={styles.metasListPanel}>
                    <div className={styles.metasListHeader}>
                        <h2 className={styles.metasListTitle}>Todas las metas</h2>
                        <div className={styles.metasSearchRow}>
                            <SearchInput 
                                value={searchQuery} 
                                onChange={setSearchQuery} 
                                placeholder="Buscar meta..." 
                            />
                            <SelectFilter 
                                value={statusFilter} 
                                onChange={setStatusFilter} 
                                options={filterOptions} 
                            />
                        </div>
                    </div>

                    {filteredGoals.length === 0 ? (
                        <div className={styles.emptyList}>No se encontraron metas.</div>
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
                                                <div className={styles.metaItemPriority} style={{ color: getPriorityColorVar(g.tag) }}>
                                                    <Icon name="star" size={11} fill="currentColor" stroke="none" />
                                                    {g.tag}
                                                </div>
                                            )}

                                            <div className={styles.metaItemProgressRow}>
                                                <ProgressBar percentage={pct} color={g.color} />
                                                <span className={styles.metaItemPct}>{pct}%</span>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <div className={styles.addMetaRow} onClick={() => setIsAddModalOpen(true)}>
                        <Icon name="plus" size={14} strokeWidth={2.5} />
                        Nueva meta
                    </div>
                </Card>

                {/* Right Panel: Active Goal Details */}
                {activeGoal ? (
                    <div className={styles.metaDetailPanel}>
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
                                            <Badge variant={getPriorityVariant(activeGoal.tag)} icon={
                                                <Icon name="star" size={11} fill="currentColor" stroke="none" />
                                            }>
                                                {activeGoal.tag}
                                            </Badge>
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

                            <div className={styles.metaDetailBody}>
                                <div className={styles.metaStatGroup}>
                                    <span className={styles.metaStatLabel}>Ahorrado</span>
                                    <span className={styles.metaStatValue} style={{ color: activeGoal.color }}>
                                        ${activeGoal.current.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>

                                <GoalDonutChart activeGoal={activeGoal} />

                                <div className={`${styles.metaStatGroup} ${styles.metaStatGroupEnd}`}>
                                    <span className={styles.metaStatLabel}>Faltante</span>
                                    <span className={`${styles.metaStatValue} ${styles.metaStatValueNeutral}`}>
                                        ${activeGoalRemaining.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                            </div>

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

                        {/* Progress Chart using AreaChart abstractions */}
                        <Card className={styles.metaChartCard}>
                            <div className={styles.metaChartHeader}>
                                <span className={styles.metaChartTitle}>Progreso de ahorro</span>
                                <div className={styles.chartHeaderActions}>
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
                                        <Icon name="chevron-down" size={12} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>

                            <GoalAreaChart activeGoal={activeGoal} />
                        </Card>

                        {/* Recent Activity + Tips */}
                        <div className={styles.metaBottomGrid}>
                            <Card className={styles.metaBottomCard}>
                                <div className={styles.metaBottomHeader}>
                                    <span className={styles.metaBottomTitle}>Actividad reciente</span>
                                </div>
                                <div className={styles.metaActivityList}>
                                    <div className={styles.metaActivityItem}>
                                        <div className={`${styles.metaActivityIcon} ${styles.activityIconGreen}`}>
                                            <Icon name="credit-card" size={15} stroke="#10b981" />
                                        </div>
                                        <div className={styles.metaActivityBody}>
                                            <div className={styles.metaActivityName}>Aporte de ahorro manual</div>
                                            <div className={styles.metaActivitySub}>Último aporte</div>
                                        </div>
                                        <div>
                                            <div className={styles.metaActivityAmount}>+${activeGoal.current > 300 ? '300.00' : activeGoal.current.toFixed(2)}</div>
                                        </div>
                                    </div>
                                    <div className={styles.metaActivityItem}>
                                        <div className={`${styles.metaActivityIcon} ${styles.activityIconBlue}`}>
                                            <Icon name="edit" size={15} stroke="#3b82f6" />
                                        </div>
                                        <div className={styles.metaActivityBody}>
                                            <div className={styles.metaActivityName}>Creación de la meta</div>
                                            <div className={styles.metaActivitySub}>Creada originalmente</div>
                                        </div>
                                        <div className={styles.alignRight}>
                                            <div className={styles.activityDate}>15 abr 2024</div>
                                        </div>
                                    </div>
                                </div>
                                <span className={styles.metaSeeAll}>Ver toda la actividad</span>
                            </Card>

                            <Card className={styles.metaBottomCard}>
                                <div className={styles.metaBottomHeader}>
                                    <span className={styles.metaBottomTitle}>Consejos para alcanzar tu meta</span>
                                </div>
                                <div className={styles.metaTipsList}>
                                    <TipBanner 
                                        text={activeGoalPct > 50
                                            ? '¡Has superado la mitad del camino! Continúa con este excelente ritmo.'
                                            : 'Ahorrar consistentemente todos los meses es la clave para llegar a la meta.'}
                                        variant="info"
                                        icon="🎯"
                                    />
                                    <TipBanner 
                                        text="Considera programar transferencias automáticas para simplificar y asegurar tu ahorro."
                                        variant="warning"
                                        icon="💡"
                                    />
                                    <TipBanner 
                                        text="Revisa tus presupuestos de ocio para ver si puedes redireccionar excedentes a esta meta."
                                        variant="danger"
                                        icon="📊"
                                    />
                                </div>
                                <span className={styles.metaSeeAll}>Ver más consejos</span>
                            </Card>
                        </div>
                    </div>
                ) : (
                    <div className={styles.noSelectedGoal}>No hay ninguna meta seleccionada.</div>
                )}
            </div>

            {/* Modal: Add savings goal */}
            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Nueva Meta de Ahorro">
                <form onSubmit={handleAddGoal} className={styles.form}>
                    <FormInput 
                        label="Nombre del objetivo"
                        type="text"
                        placeholder="Ej. Viaje a Japón, Fondo de emergencia, Auto"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        required
                        disabled={isSaving}
                    />

                    <div className={styles.formRow}>
                        <FormInput 
                            label="Monto objetivo total"
                            type="number"
                            placeholder="Ej. 5000"
                            min="1"
                            step="any"
                            value={newTotal}
                            onChange={(e) => setNewTotal(e.target.value)}
                            required
                            disabled={isSaving}
                        />

                        <FormInput 
                            label="Monto ahorrado inicial"
                            type="number"
                            placeholder="Ej. 0"
                            min="0"
                            step="any"
                            value={newCurrent}
                            onChange={(e) => setNewCurrent(e.target.value)}
                            disabled={isSaving}
                        />
                    </div>

                    <div className={styles.formRow}>
                        <FormSelect 
                            label="Prioridad / Etiqueta"
                            value={newTag}
                            onChange={(e) => setNewTag(e.target.value)}
                            disabled={isSaving}
                        >
                            <option value="Meta prioritaria">Meta prioritaria (Estrella)</option>
                            <option value="Meta secundaria">Meta secundaria</option>
                            <option value="Largo plazo">Largo plazo</option>
                        </FormSelect>

                        <FormInput 
                            label="Fecha objetivo"
                            type="text"
                            placeholder="Ej. Dic 2025 o May 2026"
                            value={newDate}
                            onChange={(e) => setNewDate(e.target.value)}
                            required
                            disabled={isSaving}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Icono / Emoji</label>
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
                        <label className={styles.label}>Color representativo</label>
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
                        onCancel={() => setIsAddModalOpen(false)}
                        submitting={isSaving}
                        submitLabel="Crear meta"
                    />
                </form>
            </Modal>

            {/* Modal: Contribute savings */}
            <Modal isOpen={isContributeModalOpen} onClose={() => setIsContributeModalOpen(false)} title="Aportar ahorros">
                <form onSubmit={handleContributeSavings} className={styles.form}>
                    <FormInput 
                        label="Monto a aportar"
                        type="number"
                        placeholder="Ej. 300"
                        min="1"
                        step="any"
                        value={contributeAmount}
                        onChange={(e) => setContributeAmount(e.target.value)}
                        required
                        disabled={isContributing}
                        autoFocus
                    />
                    <p className={styles.formHelpText}>
                        Este monto se sumará al saldo actual de la meta.
                    </p>

                    <FormActions 
                        onCancel={() => setIsContributeModalOpen(false)}
                        submitting={isContributing}
                        submitLabel="Confirmar aporte"
                    />
                </form>
            </Modal>
        </div>
    );
}
