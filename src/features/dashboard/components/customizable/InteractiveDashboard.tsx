"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';

import { WidgetWrapper } from './WidgetWrapper';
import { RecentTransactions } from '../RecentTransactions';
import { GoalsSummary } from '../GoalsSummary';
import { AccountBalancesWidget } from '../AccountBalancesWidget';
import { InvestmentsSummary } from '../InvestmentsSummary';
import { UpcomingInvoices } from '../UpcomingInvoices';
import { IntegrationsStatus } from '../IntegrationsStatus';
import { PlanWidget } from '../PlanWidget';

const CashflowChart = dynamic(() => import('../CashflowChart').then(m => ({ default: m.CashflowChart })), { ssr: false });
const ExpensesDonut = dynamic(() => import('../ExpensesDonut').then(m => ({ default: m.ExpensesDonut })), { ssr: false });
const InvestmentEvolution = dynamic(() => import('../InvestmentEvolution').then(m => ({ default: m.InvestmentEvolution })), { ssr: false });
const CategorySpending = dynamic(() => import('../CategorySpending').then(m => ({ default: m.CategorySpending })), { ssr: false });
const BudgetSummary = dynamic(() => import('../BudgetSummary').then(m => ({ default: m.BudgetSummary })), { ssr: false });
import { Modal } from '@/shared/ui/Modal/Modal';
import { Button } from '@/shared/ui/forms/Button/Button';
import { LoadingState } from '@/shared/ui/feedback/LoadingState/LoadingState';
import { DashboardWidget } from '@/shared/db/db';
import { useWidgets } from '@/shared/lib/swr';
import { saveWidgetsAction } from '@/shared/services/actions';
import { useParams } from 'next/navigation';
import { BudgetCustomizerModal } from './BudgetCustomizerModal';
import styles from './InteractiveDashboard.module.css';

const DEFAULT_WIDGETS: DashboardWidget[] = [
    { id: "w1", type: "cashflow", title: "Flujo de Caja", description: "Gráfico compuesto mensual de ingresos, gastos y ahorro.", icon: "📈", gridW: 6, gridH: 6, order: 0, visible: true },
    { id: "w2", type: "budgets", title: "Presupuestos", description: "Seguimiento y progreso del presupuesto mensual con gráfico.", icon: "📊", gridW: 4, gridH: 6, order: 1, visible: true },
    { id: "w2_compact", type: "budgets_compact", title: "Presupuestos (Compacto)", description: "Seguimiento y progreso del presupuesto mensual sin gráfico.", icon: "📊", gridW: 4, gridH: 6, order: 12, visible: false },
    { id: "w4", type: "transactions", title: "Transacciones Recientes", description: "Lista de transacciones financieras más recientes.", icon: "💸", gridW: 4, gridH: 6, order: 2, visible: true },
    { id: "w5", type: "donut", title: "Distribución de Gastos", description: "Distribución de gastos categorizados en forma de dona.", icon: "🍩", gridW: 4, gridH: 6, order: 3, visible: true },
    { id: "w6", type: "goals", title: "Metas de Ahorro", description: "Progreso y fechas límite de tus metas de ahorro.", icon: "🎯", gridW: 4, gridH: 6, order: 4, visible: true },
    { id: "w3", type: "accounts", title: "Saldos de Cuentas", description: "Resumen de saldos, tipos e instituciones bancarias.", icon: "💳", gridW: 4, gridH: 6, order: 5, visible: false },
    { id: "w7", type: "investments", title: "Rendimiento de Inversiones", description: "Resumen de saldos invertidos, rendimiento y activos principales.", icon: "💼", gridW: 4, gridH: 6, order: 6, visible: true },
    { id: "w8", type: "billing", title: "Próximas Facturas", description: "Lista de facturas por vencer y su estado de cobro.", icon: "🧾", gridW: 4, gridH: 6, order: 7, visible: false },
    { id: "w9", type: "integrations", title: "Conexiones Bancarias", description: "Estado y fecha de última sincronización de cuentas bancarias.", icon: "🔌", gridW: 4, gridH: 6, order: 8, visible: false },
    { id: "w10", type: "plan", title: "Plan de Suscripción", description: "Visualiza tu plan de facturación actual y su estado.", icon: "👑", gridW: 4, gridH: 6, order: 9, visible: true },
    { id: "w11", type: "investment_evolution", title: "Evolución de Cartera", description: "Gráfico de área con el crecimiento histórico de tus inversiones.", icon: "📈", gridW: 6, gridH: 6, order: 10, visible: true },
    { id: "w12", type: "category_spending", title: "Gastos por Categoría", description: "Gráfico de barras de gastos acumulados por categoría de consumo.", icon: "🏷️", gridW: 4, gridH: 6, order: 11, visible: true }
];

const WIDGET_MIN_WIDTHS: Record<string, number> = {
    cashflow: 3,
    budgets: 3,
    budgets_compact: 3,
    transactions: 3,
    recent_transactions: 3,
    donut: 3,
    expenses_donut: 3,
    goals: 3,
    accounts: 3,
    investments: 3,
    billing: 3,
    integrations: 3,
    plan: 3,
    investment_evolution: 3,
    category_spending: 3
};

const WIDGET_MAX_WIDTHS: Record<string, number> = {
    cashflow: 6,
    budgets: 6,
    budgets_compact: 6,
    transactions: 6,
    recent_transactions: 6,
    donut: 6,
    expenses_donut: 6,
    goals: 6,
    accounts: 6,
    investments: 6,
    billing: 6,
    integrations: 6,
    plan: 6,
    investment_evolution: 6,
    category_spending: 6
};

const WIDGET_MIN_HEIGHTS: Record<string, number> = {
    cashflow: 6,
    budgets: 6,
    budgets_compact: 6,
    transactions: 6,
    recent_transactions: 6,
    donut: 6,
    expenses_donut: 6,
    goals: 6,
    accounts: 6,
    investments: 6,
    billing: 6,
    integrations: 6,
    plan: 6,
    investment_evolution: 6,
    category_spending: 6
};

const WIDGET_MAX_HEIGHTS: Record<string, number> = {
    cashflow: 6,
    budgets: 6,
    budgets_compact: 6,
    transactions: 6,
    recent_transactions: 6,
    donut: 6,
    expenses_donut: 6,
    goals: 6,
    accounts: 6,
    investments: 6,
    billing: 6,
    integrations: 6,
    plan: 6,
    investment_evolution: 6,
    category_spending: 6
};


const WidgetContent = React.memo(function WidgetContent({ type, id }: { type: string; id: string }) {
    switch (type) {
        case 'cashflow': return <CashflowChart />;
        case 'budgets': return <BudgetSummary id={id} variant="donut_integrated" />;
        case 'budgets_compact': return <BudgetSummary id={id} variant="linear_pure" />;
        case 'transactions':
        case 'recent_transactions': return <RecentTransactions />;
        case 'donut':
        case 'expenses_donut': return <ExpensesDonut />;
        case 'goals': return <GoalsSummary />;
        case 'accounts': return <AccountBalancesWidget />;
        case 'investments': return <InvestmentsSummary />;
        case 'billing': return <UpcomingInvoices />;
        case 'integrations': return <IntegrationsStatus />;
        case 'plan': return <PlanWidget />;
        case 'investment_evolution': return <InvestmentEvolution />;
        case 'category_spending': return <CategorySpending />;
        default: return <div className={styles.widgetNotAvailable}>Widget no disponible</div>;
    }
});

const WidgetPreviewContent = React.memo(function WidgetPreviewContent({ 
    type, variant, linecap, iconSizeProp 
}: { 
    type: string; 
    variant: 'donut_integrated' | 'linear_pure' | 'donut_multicategory'; 
    linecap: 'round' | 'mixed' | 'flat'; 
    iconSizeProp: 'large' | 'small' | 'hybrid'; 
}) {
    if (type === 'budgets' || type === 'budgets_compact') {
        return <BudgetSummary variant={variant} linecap={linecap} iconSizeProp={iconSizeProp} customUsedPct={45} />;
    }
    return <WidgetContent type={type} id="preview" />;
});

function SettingsIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
            <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
            <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
            <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
        </svg>
    );
}

function PlusIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    );
}

function ResetIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
        </svg>
    );
}

function CloseIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    );
}

function CheckIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    );
}

interface DashboardGridProps {
    widgets: DashboardWidget[];
    isEditMode: boolean;
    handleResize: (id: string, newW: number) => void;
    handleResizeHeight: (id: string, newH: number) => void;
    handleDragStart: (id: string) => void;
    handleDragEnter: (targetId: string) => void;
    handleDragEnd: () => void;
    handleDelete: (id: string) => void;
    handleEditSettings: (id: string) => void;
    settingsVersion: number;
}

const DashboardGrid = React.memo(function DashboardGrid({
    widgets,
    isEditMode,
    handleResize,
    handleResizeHeight,
    handleDragStart,
    handleDragEnter,
    handleDragEnd,
    handleDelete,
    handleEditSettings,
    settingsVersion
}: DashboardGridProps) {
    const activeWidgets = useMemo(
        () => widgets.filter((w) => w.visible).sort((a, b) => a.order - b.order),
        [widgets]
    );

    return (
        <div className={styles.gridContainer}>
            {activeWidgets.map((w) => {
                let maxW = WIDGET_MAX_WIDTHS[w.type] || 6;
                let maxH = WIDGET_MAX_HEIGHTS[w.type] || 6;
                
                if (w.type === 'budgets' || w.type === 'budgets_compact') {
                    let activeVariant = w.type === 'budgets_compact' ? 'linear_pure' : 'donut_integrated';
                    if (typeof window !== 'undefined') {
                        const savedStr = localStorage.getItem(`widget_settings_${w.id}`);
                        if (savedStr) {
                            try {
                                const parsed = JSON.parse(savedStr);
                                if (parsed.variant) activeVariant = parsed.variant;
                            } catch (e) {}
                        }
                    }
                    if (activeVariant === 'linear_pure') {
                        maxW = 4;
                        maxH = 6;
                    } else if (activeVariant === 'donut_multicategory') {
                        maxW = 3;
                        maxH = 6;
                    }
                }
                
                return (
                    <WidgetWrapper
                        key={`${w.id}_v_${settingsVersion}`}
                        id={w.id}
                        gridW={w.gridW}
                        gridH={w.gridH || 6}
                        minW={WIDGET_MIN_WIDTHS[w.type] || 3}
                        maxW={maxW}
                        minH={WIDGET_MIN_HEIGHTS[w.type] || 6}
                        maxH={maxH}
                        isEditMode={isEditMode}
                        onResize={handleResize}
                        onResizeHeight={handleResizeHeight}
                        onDragStart={handleDragStart}
                        onDragEnter={handleDragEnter}
                        onDragEnd={handleDragEnd}
                        onDelete={handleDelete}
                        onEditSettings={handleEditSettings}
                    >
                        <WidgetContent type={w.type} id={w.id} />
                    </WidgetWrapper>
                );
            })}
        </div>
    );
});


export function InteractiveDashboard() {
    const params = useParams();
    const lang = (params?.lang as string) || 'es';
    const isEs = lang === 'es';

    const [widgets, setWidgets] = useState<DashboardWidget[]>([]);
    const [originalWidgets, setOriginalWidgets] = useState<DashboardWidget[]>([]);
    const [isEditMode, setIsEditMode] = useState(false);
    const [draggedId, setDraggedId] = useState<string | null>(null);
    const [isCatalogOpen, setIsCatalogOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    const [settingsVersion, setSettingsVersion] = useState(0);
    const [editingWidgetId, setEditingWidgetId] = useState<string | null>(null);
    const [customizingBudgetWidgetId, setCustomizingBudgetWidgetId] = useState<string | null>(null);

    // Catalog state
    const [selectedCatalogId, setSelectedCatalogId] = useState<string | null>(null);
    const [previewVariant, setPreviewVariant] = useState<'donut_integrated' | 'linear_pure' | 'donut_multicategory'>('donut_integrated');
    const [previewLinecap, setPreviewLinecap] = useState<'round' | 'mixed' | 'flat'>('round');
    const [previewIconSize, setPreviewIconSize] = useState<'large' | 'small' | 'hybrid'>('large');

    const previewActiveIndex = useMemo(() => {
        if (previewVariant === 'donut_integrated') return 0;
        if (previewVariant === 'linear_pure') return 1;
        return 2;
    }, [previewVariant]);

    // Settings Modal state
    const [editVariant, setEditVariant] = useState<'donut_integrated' | 'linear_pure' | 'donut_multicategory'>('donut_integrated');
    const [editLinecap, setEditLinecap] = useState<'round' | 'mixed' | 'flat'>('round');
    const [editIconSize, setEditIconSize] = useState<'large' | 'small' | 'hybrid'>('large');

    const editingWidget = useMemo(() => {
        if (!editingWidgetId) return null;
        return widgets.find(w => w.id === editingWidgetId) || null;
    }, [editingWidgetId, widgets]);

    useEffect(() => {
        if (editingWidget) {
            const savedStr = localStorage.getItem(`widget_settings_${editingWidget.id}`);
            if (savedStr) {
                try {
                    const parsed = JSON.parse(savedStr);
                    if (parsed.variant) setEditVariant(parsed.variant);
                    if (parsed.linecap) setEditLinecap(parsed.linecap);
                    if (parsed.iconSize) setEditIconSize(parsed.iconSize);
                } catch (e) {
                    console.error(e);
                }
            } else {
                setEditVariant(editingWidget.type === 'budgets_compact' ? 'linear_pure' : 'donut_integrated');
                setEditLinecap('round');
                setEditIconSize('large');
            }
        }
    }, [editingWidget]);

    const hiddenWidgets = useMemo(() => widgets.filter((w) => !w.visible), [widgets]);

    // Select the first hidden widget when opening the catalog
    useEffect(() => {
        if (isCatalogOpen && hiddenWidgets.length > 0) {
            setSelectedCatalogId(hiddenWidgets[0].id);
        }
    }, [isCatalogOpen, hiddenWidgets]);

    const selectedWidget = useMemo(() => {
        return widgets.find(w => w.id === selectedCatalogId) || null;
    }, [selectedCatalogId, widgets]);

    useEffect(() => {
        if (selectedWidget) {
            setPreviewVariant(selectedWidget.type === 'budgets_compact' ? 'linear_pure' : 'donut_integrated');
            setPreviewLinecap('round');
            setPreviewIconSize('large');
        }
    }, [selectedWidget]);

    const { data: rawWidgets, isLoading: swrLoading, mutate } = useWidgets();

    useEffect(() => {
        if (rawWidgets) {
            if (Array.isArray(rawWidgets) && rawWidgets.length > 0) {
                const isSameType = (t1: string, t2: string) => {
                    if (t1 === t2) return true;
                    const transactionsTypes = ['transactions', 'recent_transactions'];
                    if (transactionsTypes.includes(t1) && transactionsTypes.includes(t2)) return true;
                    const donutTypes = ['donut', 'expenses_donut'];
                    if (donutTypes.includes(t1) && donutTypes.includes(t2)) return true;
                    return false;
                };

                const merged = [...rawWidgets];
                DEFAULT_WIDGETS.forEach((defaultW) => {
                    const exists = merged.some(w => isSameType(w.type, defaultW.type));
                    if (!exists) {
                        let newId = defaultW.id;
                        if (merged.some(w => w.id === newId)) {
                            newId = `${defaultW.id}_unique_${Math.random().toString(36).substring(2, 5)}`;
                        }
                        merged.push({
                            ...defaultW,
                            id: newId
                        });
                    }
                });

                // También asegurar que todos los widgets tengan definida la propiedad gridH y respeten las dimensiones mínimas y máximas
                const withHeights = merged.map(w => {
                    const match = DEFAULT_WIDGETS.find(dw => isSameType(dw.type, w.type));
                    const minW = WIDGET_MIN_WIDTHS[w.type] || 3;
                    const minH = WIDGET_MIN_HEIGHTS[w.type] || 6;
                    
                    let maxW = 6;
                    let maxH = 6;
                    if (w.type === 'budgets' || w.type === 'budgets_compact') {
                        let activeVariant = w.type === 'budgets_compact' ? 'linear_pure' : 'donut_integrated';
                        if (typeof window !== 'undefined') {
                            const savedStr = localStorage.getItem(`widget_settings_${w.id}`);
                            if (savedStr) {
                                try {
                                    const parsed = JSON.parse(savedStr);
                                    if (parsed.variant) activeVariant = parsed.variant;
                                } catch (e) {}
                            }
                        }
                        if (activeVariant === 'linear_pure') {
                            maxW = 4;
                            maxH = 6;
                        } else if (activeVariant === 'donut_multicategory') {
                            maxW = 3;
                            maxH = 6;
                        }
                    }
                    
                    return {
                        ...w,
                        gridW: Math.max(minW, Math.min(maxW, w.gridW || (match ? match.gridW : 3))),
                        gridH: Math.max(minH, Math.min(maxH, w.gridH || (match ? match.gridH : 6)))
                    };
                });


                withHeights.sort((a, b) => a.order - b.order);
                setWidgets(withHeights);
            } else {
                setWidgets(DEFAULT_WIDGETS);
            }
        } else if (rawWidgets === undefined && !swrLoading) {
            setWidgets(DEFAULT_WIDGETS);
        }
    }, [rawWidgets, swrLoading]);
    const loading = swrLoading && widgets.length === 0;

    const scrollSpeedRef = useRef<number>(0);
    const scrollIntervalRef = useRef<number | null>(null);

    const startAutoScroll = useCallback(() => {
        if (scrollIntervalRef.current) return;
        scrollIntervalRef.current = window.setInterval(() => {
            window.scrollBy({ top: scrollSpeedRef.current, behavior: 'instant' as any });
        }, 16);
    }, []);

    const stopAutoScroll = useCallback(() => {
        if (scrollIntervalRef.current) {
            window.clearInterval(scrollIntervalRef.current);
            scrollIntervalRef.current = null;
        }
    }, []);

    useEffect(() => {
        const handleDragOverGlobal = (e: DragEvent) => {
            if (!draggedId) return;

            const threshold = 100; // px from the edge
            const speedMultiplier = 0.25;
            const clientY = e.clientY;
            const viewportHeight = window.innerHeight;

            if (clientY < threshold) {
                // Scroll up
                scrollSpeedRef.current = -Math.max(5, (threshold - clientY) * speedMultiplier);
                startAutoScroll();
            } else if (clientY > viewportHeight - threshold) {
                // Scroll down
                scrollSpeedRef.current = Math.max(5, (clientY - (viewportHeight - threshold)) * speedMultiplier);
                startAutoScroll();
            } else {
                stopAutoScroll();
            }
        };

        const handleDragEndGlobal = () => {
            setDraggedId(null);
            stopAutoScroll();
        };

        window.addEventListener('dragover', handleDragOverGlobal);
        window.addEventListener('dragend', handleDragEndGlobal, { passive: true });
        window.addEventListener('drop', handleDragEndGlobal, { passive: true });

        return () => {
            window.removeEventListener('dragover', handleDragOverGlobal);
            window.removeEventListener('dragend', handleDragEndGlobal);
            window.removeEventListener('drop', handleDragEndGlobal);
            if (scrollIntervalRef.current) {
                window.clearInterval(scrollIntervalRef.current);
                scrollIntervalRef.current = null;
            }
        };
    }, [draggedId, startAutoScroll, stopAutoScroll]);
    function startEditing() {
        setSaveError(null);
        setOriginalWidgets(JSON.parse(JSON.stringify(widgets)));
        setIsEditMode(true);
    }

    function cancelEditing() {
        setWidgets(originalWidgets);
        setSaveError(null);
        setIsEditMode(false);
    }

    async function saveChanges() {
        setSaving(true);
        setSaveError(null);
        try {
            const res = await saveWidgetsAction(widgets);
            if (res.isOk) {
                const updated = res.value;
                mutate(updated, { revalidate: false });
                setWidgets(updated);
                setIsEditMode(false);
            } else {
                setSaveError('No se pudo guardar la distribución del panel de control. Intenta nuevamente.');
            }
        } catch (err) {
            console.error("Error saving widgets:", err);
            setSaveError('Error de red. Verifica tu conexión e intenta de nuevo.');
        } finally {
            setSaving(false);
        }
    }

    function resetLayout() {
        widgets.forEach((w) => {
            localStorage.removeItem(`widget_settings_${w.id}`);
        });
        DEFAULT_WIDGETS.forEach((w) => {
            localStorage.removeItem(`widget_settings_${w.id}`);
        });
        setWidgets(DEFAULT_WIDGETS);
        setSettingsVersion(prev => prev + 1);
    }

    const handleEditSettings = useCallback((id: string) => {
        const widget = widgets.find(w => w.id === id);
        if (widget && (widget.type === 'budgets' || widget.type === 'budgets_compact')) {
            setCustomizingBudgetWidgetId(id);
        } else {
            setEditingWidgetId(id);
        }
    }, [widgets]);

    function saveWidgetSettings() {
        if (!editingWidgetId) return;
        const newSettings = {
            variant: editVariant,
            linecap: editLinecap,
            iconSize: editIconSize
        };
        localStorage.setItem(`widget_settings_${editingWidgetId}`, JSON.stringify(newSettings));
        setSettingsVersion(prev => prev + 1);
        setEditingWidgetId(null);
    }

    const handleResize = useCallback((id: string, newW: number) => {
        setWidgets((prev) =>
            prev.map((w) =>
                w.id === id ? { ...w, gridW: newW } : w
            )
        );
    }, []);

    const handleResizeHeight = useCallback((id: string, newH: number) => {
        setWidgets((prev) =>
            prev.map((w) =>
                w.id === id ? { ...w, gridH: newH } : w
            )
        );
    }, []);

    const handleDragStart = useCallback((id: string) => {
        setDraggedId(id);
    }, []);

    const handleDragEnter = useCallback((targetId: string) => {
        setDraggedId(currentDraggedId => {
            if (!currentDraggedId || currentDraggedId === targetId) return currentDraggedId;
            setWidgets(prev => {
                const dragIdx = prev.findIndex(w => w.id === currentDraggedId);
                const targetIdx = prev.findIndex(w => w.id === targetId);
                if (dragIdx === -1 || targetIdx === -1) return prev;
                const next = [...prev];
                const [dragged] = next.splice(dragIdx, 1);
                next.splice(targetIdx, 0, dragged);
                return next.map((w, i) => ({ ...w, order: i }));
            });
            return currentDraggedId;
        });
    }, []);

    const handleDragEnd = useCallback(() => {
        setDraggedId(null);
    }, []);

    const handleDelete = useCallback((id: string) => {
        setWidgets((prev) =>
            prev.map((w) =>
                w.id === id ? { ...w, visible: false } : w
            )
        );
    }, []);

    const handleAddWidget = useCallback((id: string) => {
        setWidgets((prev) => {
            const maxOrder = Math.max(...prev.map(w => w.order), -1);
            return prev.map((w) =>
                w.id === id ? { ...w, visible: true, order: maxOrder + 1 } : w
            );
        });
    }, []);

    if (loading) {
        return <LoadingState message="Cargando panel de control..." />;
    }

    return (
        <div>
            {/* Toolbar */}
            <div className={`${styles.toolbar} ${isEditMode ? styles.editActive : ''}`}>
                {isEditMode ? (
                    <>
                        <div className={styles.toolbarLeft}>
                            <div className={styles.editTitleWrapper}>
                                <span className={styles.pulseDot} />
                                <span className={styles.editInfo}>
                                    {isEs 
                                        ? "Modo Edición activo. Arrastra las tarjetas para ordenar o los bordes para redimensionar." 
                                        : "Edit Mode active. Drag cards to reorder or edges to resize."
                                    }
                                </span>
                            </div>
                            {saveError && (
                                <span className={styles.saveErrorMsg} role="alert">
                                    ⚠️ {saveError}
                                </span>
                            )}
                        </div>
                        <div className={styles.toolbarActions}>
                            {hiddenWidgets.length > 0 && (
                                <Button
                                    variant="secondary"
                                    onClick={() => setIsCatalogOpen(true)}
                                    icon={<PlusIcon />}
                                >
                                    {isEs ? `Añadir Widget (${hiddenWidgets.length})` : `Add Widget (${hiddenWidgets.length})`}
                                </Button>
                            )}
                            <Button
                                variant="secondary"
                                onClick={resetLayout}
                                title={isEs ? "Restablecer cuadrícula por defecto" : "Reset dashboard to default"}
                                icon={<ResetIcon />}
                            >
                                {isEs ? "Restablecer" : "Reset"}
                            </Button>
                            <Button
                                variant="danger"
                                onClick={cancelEditing}
                                icon={<CloseIcon />}
                            >
                                {isEs ? "Cancelar" : "Cancel"}
                            </Button>
                            <Button
                                variant="primary"
                                onClick={saveChanges}
                                isLoading={saving}
                                icon={<CheckIcon />}
                            >
                                {isEs ? "Guardar" : "Save"}
                            </Button>
                        </div>
                    </>
                ) : (
                    <>
                        <span className={styles.editInfo}>
                            {isEs 
                                ? "Personaliza el orden y tamaño de los elementos del dashboard a tu medida." 
                                : "Personalize the order and size of your dashboard widgets to your liking."
                            }
                        </span>
                        <Button
                            variant="primary"
                            onClick={startEditing}
                            icon={<SettingsIcon />}
                        >
                            {isEs ? "Personalizar Dashboard" : "Personalize Dashboard"}
                        </Button>
                    </>
                )}
            </div>

            {/* Widgets Grid Container */}
            <DashboardGrid
                widgets={widgets}
                isEditMode={isEditMode}
                handleResize={handleResize}
                handleResizeHeight={handleResizeHeight}
                handleDragStart={handleDragStart}
                handleDragEnter={handleDragEnter}
                handleDragEnd={handleDragEnd}
                handleDelete={handleDelete}
                handleEditSettings={handleEditSettings}
                settingsVersion={settingsVersion}
            />

            {/* Widget Settings Modal */}
            <Modal
                isOpen={!!editingWidgetId}
                onClose={() => setEditingWidgetId(null)}
                title={isEs ? `Configurar Widget: ${editingWidget?.title}` : `Configure Widget: ${editingWidget?.title}`}
            >
                {editingWidget && (editingWidget.type === 'budgets' || editingWidget.type === 'budgets_compact') ? (
                    <div className={styles.settingsForm}>
                        <div className={styles.previewControlGroup}>
                            <label>{isEs ? 'Variante del Gráfico' : 'Chart Variant'}</label>
                            <select 
                                value={editVariant} 
                                onChange={(e) => setEditVariant(e.target.value as any)}
                            >
                                <option value="donut_integrated">{isEs ? 'Dona Integrada' : 'Integrated Donut'}</option>
                                <option value="linear_pure">{isEs ? 'Lineal Puro' : 'Pure Linear'}</option>
                                <option value="donut_multicategory">{isEs ? 'Dona Multicategoría' : 'Multicategory Donut'}</option>
                            </select>
                        </div>
                        
                        <div className={styles.previewControlGroup}>
                            <label>{isEs ? 'Estilo de Extremos (Linecap)' : 'End Style (Linecap)'}</label>
                            <select 
                                value={editLinecap} 
                                onChange={(e) => setEditLinecap(e.target.value as any)}
                            >
                                <option value="round">{isEs ? 'Redondeado' : 'Round'}</option>
                                <option value="mixed">{isEs ? 'Mixto' : 'Mixed'}</option>
                                <option value="flat">{isEs ? 'Recto' : 'Flat'}</option>
                            </select>
                        </div>

                        <div className={styles.previewControlGroup}>
                            <label>{isEs ? 'Tamaño de Iconos' : 'Icon Size'}</label>
                            <select 
                                value={editIconSize} 
                                onChange={(e) => setEditIconSize(e.target.value as any)}
                            >
                                <option value="large">{isEs ? 'Grande' : 'Large'}</option>
                                <option value="small">{isEs ? 'Chico' : 'Small'}</option>
                                <option value="hybrid">{isEs ? 'Híbrido' : 'Hybrid'}</option>
                            </select>
                        </div>

                        <div className={styles.settingsActions}>
                            <Button variant="secondary" onClick={() => setEditingWidgetId(null)}>
                                {isEs ? 'Cancelar' : 'Cancel'}
                            </Button>
                            <Button variant="primary" onClick={saveWidgetSettings}>
                                {isEs ? 'Guardar' : 'Save'}
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className={styles.settingsFormEmpty}>
                        {isEs ? 'Este widget no posee configuraciones personalizadas adicionales.' : 'This widget has no additional custom settings.'}
                        <div className={styles.settingsActions}>
                            <Button variant="primary" onClick={() => setEditingWidgetId(null)}>
                                {isEs ? 'Aceptar' : 'OK'}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Catalog Modal */}
            <Modal
                isOpen={isCatalogOpen}
                onClose={() => setIsCatalogOpen(false)}
                size="large"
                title={isEs ? "Catálogo de Widgets" : "Widget Catalog"}
            >
                {hiddenWidgets.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2.5rem 0', color: 'var(--text-light)', fontSize: 'var(--fs-sm)' }}>
                        {isEs ? "Todos los widgets están activos en tu dashboard." : "All widgets are active on your dashboard."}
                    </div>
                ) : (
                    <div className={styles.catalogSplitLayout}>
                        {/* Left Column: List */}
                        <div className={styles.catalogLeftCol}>
                            {hiddenWidgets.map((w) => {
                                const isActive = w.id === selectedCatalogId;
                                return (
                                    <div 
                                        key={w.id} 
                                        className={`${styles.catalogItem} ${isActive ? styles.catalogItemActive : ''}`}
                                        onClick={() => setSelectedCatalogId(w.id)}
                                    >
                                        <div className={styles.catalogItemInfo}>
                                            <span className={styles.catalogItemTitle}>
                                                {w.icon} {w.title}
                                            </span>
                                            <span className={styles.catalogItemDesc}>{w.description}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className={styles.catalogRightCol}>
                            {selectedWidget ? (
                                <>
                                    <div className={styles.previewHeaderRow}>
                                        <h4 className={styles.previewTitle}>
                                            {isEs ? 'Previsualización del Widget' : 'Widget Preview'}
                                        </h4>
                                        <span className={styles.minSizeBadge}>
                                            {isEs ? 'Medidas mínimas:' : 'Min size:'} {WIDGET_MIN_WIDTHS[selectedWidget.type] || 3} × {WIDGET_MIN_HEIGHTS[selectedWidget.type] || 6}
                                        </span>
                                    </div>
                                    
                                    <div className={styles.previewContainer}>
                                        <div className={styles.previewWidgetWrapper}>
                                            {(selectedWidget.type === 'budgets' || selectedWidget.type === 'budgets_compact') ? (
                                                <>
                                                    {previewActiveIndex > 0 && (
                                                        <button 
                                                            className={`${styles.widgetNavArrow} ${styles.widgetArrowLeft}`}
                                                            onClick={() => {
                                                                const list: ('donut_integrated' | 'linear_pure' | 'donut_multicategory')[] = [
                                                                    'donut_integrated',
                                                                    'linear_pure',
                                                                    'donut_multicategory'
                                                                ];
                                                                setPreviewVariant(list[previewActiveIndex - 1]);
                                                            }}
                                                            type="button"
                                                            title={isEs ? "Variante anterior" : "Previous variant"}
                                                        >
                                                            &#10094;
                                                        </button>
                                                    )}

                                                    <div className={styles.carouselViewport}>
                                                        <div 
                                                            className={styles.carouselTrack}
                                                            style={{
                                                                transform: `translateX(-${previewActiveIndex * 33.33333}%)`
                                                            }}
                                                        >
                                                            <div className={styles.carouselSlide}>
                                                                <BudgetSummary 
                                                                    variant="donut_integrated"
                                                                    linecap={previewLinecap}
                                                                    iconSizeProp={previewIconSize}
                                                                    customUsedPct={45}
                                                                />
                                                            </div>
                                                            <div className={styles.carouselSlide}>
                                                                <BudgetSummary 
                                                                    variant="linear_pure"
                                                                    linecap={previewLinecap}
                                                                    iconSizeProp={previewIconSize}
                                                                    customUsedPct={45}
                                                                />
                                                            </div>
                                                            <div className={styles.carouselSlide}>
                                                                <BudgetSummary 
                                                                    variant="donut_multicategory"
                                                                    linecap={previewLinecap}
                                                                    iconSizeProp={previewIconSize}
                                                                    customUsedPct={45}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {previewActiveIndex < 2 && (
                                                        <button 
                                                            className={`${styles.widgetNavArrow} ${styles.widgetArrowRight}`}
                                                            onClick={() => {
                                                                const list: ('donut_integrated' | 'linear_pure' | 'donut_multicategory')[] = [
                                                                    'donut_integrated',
                                                                    'linear_pure',
                                                                    'donut_multicategory'
                                                                ];
                                                                setPreviewVariant(list[previewActiveIndex + 1]);
                                                            }}
                                                            type="button"
                                                            title={isEs ? "Variante siguiente" : "Next variant"}
                                                        >
                                                            &#10095;
                                                        </button>
                                                    )}
                                                </>
                                            ) : (
                                                <WidgetPreviewContent 
                                                    type={selectedWidget.type} 
                                                    variant={previewVariant} 
                                                    linecap={previewLinecap} 
                                                    iconSizeProp={previewIconSize} 
                                                />
                                            )}
                                        </div>
                                    </div>

                                    <div className={styles.previewActions}>
                                        <Button
                                            variant="primary"
                                            onClick={() => {
                                                if (selectedWidget.type === 'budgets' || selectedWidget.type === 'budgets_compact') {
                                                    setCustomizingBudgetWidgetId(selectedWidget.id);
                                                } else {
                                                    handleAddWidget(selectedWidget.id);
                                                    setSettingsVersion(prev => prev + 1);
                                                    if (hiddenWidgets.length <= 1) {
                                                        setIsCatalogOpen(false);
                                                    } else {
                                                        const remaining = hiddenWidgets.filter(w => w.id !== selectedWidget.id);
                                                        if (remaining.length > 0) {
                                                            setSelectedCatalogId(remaining[0].id);
                                                        }
                                                    }
                                                }
                                            }}
                                        >
                                            {(selectedWidget.type === 'budgets' || selectedWidget.type === 'budgets_compact')
                                                ? (isEs ? 'Hacer clic para editar' : 'Click to edit')
                                                : (isEs ? 'Agregar Widget' : 'Add Widget')}
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <div className={styles.emptyPreviewState}>
                                    <span>{isEs ? 'Selecciona un widget de la lista para previsualizarlo.' : 'Select a widget from the list to preview it.'}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </Modal>

            {/* Budget Customizer Modal */}
            <BudgetCustomizerModal
                isOpen={customizingBudgetWidgetId !== null}
                onClose={() => setCustomizingBudgetWidgetId(null)}
                widgetId={customizingBudgetWidgetId || ''}
                isEditMode={widgets.find(w => w.id === customizingBudgetWidgetId)?.visible || false}
                initialGridW={widgets.find(w => w.id === customizingBudgetWidgetId)?.gridW}
                initialGridH={widgets.find(w => w.id === customizingBudgetWidgetId)?.gridH}
                onConfirm={(settings) => {
                    if (customizingBudgetWidgetId) {
                        const { variant, linecap, iconSize, gridW, gridH } = settings;
                        // Save configurations in local storage
                        localStorage.setItem(`widget_settings_${customizingBudgetWidgetId}`, JSON.stringify({ variant, linecap, iconSize }));
                        
                        // Update size and visibility in widgets state
                        setWidgets(prev => {
                            const widget = prev.find(w => w.id === customizingBudgetWidgetId);
                            const wasVisible = widget ? widget.visible : false;
                            const maxOrder = Math.max(...prev.map(w => w.order), -1);
                            
                            return prev.map(w => {
                                if (w.id === customizingBudgetWidgetId) {
                                    return {
                                        ...w,
                                        gridW: gridW || w.gridW,
                                        gridH: gridH || w.gridH,
                                        visible: true,
                                        order: wasVisible ? w.order : maxOrder + 1
                                    };
                                }
                                return w;
                            });
                        });
                        
                        setSettingsVersion(prev => prev + 1);
                        setCustomizingBudgetWidgetId(null);
                        setIsCatalogOpen(false); // Close catalog modal if it was open
                    }
                }}
                lang={lang}
            />
        </div>
    );
};
