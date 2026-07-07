"use client";

import React, { useState, useEffect } from 'react';
import { WidgetWrapper } from './WidgetWrapper';
import { CashflowChart } from './CashflowChart';
import { BudgetSummary } from './BudgetSummary';
import { RecentTransactions } from './RecentTransactions';
import { ExpensesDonut } from './ExpensesDonut';
import { GoalsSummary } from './GoalsSummary';
import { AccountBalancesWidget } from './AccountBalancesWidget';
import styles from './InteractiveDashboard.module.css';

interface DashboardWidget {
    id: string;
    type: string;
    title: string;
    gridW: number;
    gridH: number;
    order: number;
    visible: boolean;
}

const DEFAULT_WIDGETS: DashboardWidget[] = [
    { id: "w1", type: "cashflow", title: "Flujo de Caja", gridW: 4, gridH: 4, order: 0, visible: true },
    { id: "w2", type: "budgets", title: "Presupuestos", gridW: 2, gridH: 4, order: 1, visible: true },
    { id: "w4", type: "transactions", title: "Transacciones Recientes", gridW: 2, gridH: 4, order: 2, visible: true },
    { id: "w5", type: "donut", title: "Distribución de Gastos", gridW: 2, gridH: 4, order: 3, visible: true },
    { id: "w6", type: "goals", title: "Metas de Ahorro", gridW: 2, gridH: 4, order: 4, visible: true },
    { id: "w3", type: "accounts", title: "Saldos de Cuentas", gridW: 2, gridH: 4, order: 5, visible: false }
];

const WIDGET_INFO: Record<string, { desc: string; icon: string }> = {
    cashflow: { desc: "Gráfico compuesto mensual de ingresos, gastos y ahorro.", icon: "📈" },
    budgets: { desc: "Seguimiento y progreso del presupuesto mensual.", icon: "📊" },
    accounts: { desc: "Resumen de saldos, tipos e instituciones bancarias.", icon: "💳" },
    transactions: { desc: "Lista de transacciones financieras más recientes.", icon: "💸" },
    donut: { desc: "Distribución de gastos categorizados en forma de dona.", icon: "🍩" },
    goals: { desc: "Progreso y fechas límite de tus metas de ahorro.", icon: "🎯" }
};

export const InteractiveDashboard: React.FC = () => {
    const [widgets, setWidgets] = useState<DashboardWidget[]>([]);
    const [originalWidgets, setOriginalWidgets] = useState<DashboardWidget[]>([]);
    const [isEditMode, setIsEditMode] = useState(false);
    const [loading, setLoading] = useState(true);
    const [draggedId, setDraggedId] = useState<string | null>(null);
    const [isCatalogOpen, setIsCatalogOpen] = useState(false);

    useEffect(() => {
        fetch('/api/dashboard/widgets')
            .then((res) => res.json())
            .then((data) => {
                if (Array.isArray(data) && data.length > 0) {
                    setWidgets(data);
                } else {
                    setWidgets(DEFAULT_WIDGETS);
                }
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading widgets layout:", err);
                setWidgets(DEFAULT_WIDGETS);
                setLoading(false);
            });
    }, []);

    const startEditing = () => {
        setOriginalWidgets(JSON.parse(JSON.stringify(widgets)));
        setIsEditMode(true);
    };

    const cancelEditing = () => {
        setWidgets(originalWidgets);
        setIsEditMode(false);
    };

    const saveChanges = async () => {
        try {
            const res = await fetch('/api/dashboard/widgets', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(widgets),
            });
            if (res.ok) {
                const updated = await res.json();
                setWidgets(updated);
                setIsEditMode(false);
            } else {
                console.error("Failed to save widgets layout");
            }
        } catch (err) {
            console.error("Error saving widgets:", err);
        }
    };

    const resetLayout = () => {
        setWidgets(DEFAULT_WIDGETS);
    };

    const handleResize = (id: string, newW: number, newH: number) => {
        setWidgets((prev) =>
            prev.map((w) =>
                w.id === id ? { ...w, gridW: newW, gridH: newH } : w
            )
        );
    };

    const handleDragStart = (id: string) => {
        setDraggedId(id);
    };

    const handleDragEnter = (targetId: string) => {
        if (!draggedId || draggedId === targetId) return;

        setWidgets((prevWidgets) => {
            // Sort by order to ensure visual consistency
            const sorted = [...prevWidgets].sort((a, b) => a.order - b.order);
            const draggedIndex = sorted.findIndex(w => w.id === draggedId);
            const targetIndex = sorted.findIndex(w => w.id === targetId);

            if (draggedIndex === -1 || targetIndex === -1) return prevWidgets;

            const result = [...sorted];
            // Swap positions in array
            const [removed] = result.splice(draggedIndex, 1);
            result.splice(targetIndex, 0, removed);

            // Reassign ordered indexes
            return result.map((w, idx) => ({
                ...w,
                order: idx
            }));
        });
    };

    const handleDragEnd = () => {
        setDraggedId(null);
    };

    const handleDelete = (id: string) => {
        setWidgets((prev) =>
            prev.map((w) =>
                w.id === id ? { ...w, visible: false } : w
            )
        );
    };

    const handleAddWidget = (id: string) => {
        setWidgets((prev) => {
            const maxOrder = Math.max(...prev.map(w => w.order), -1);
            return prev.map((w) =>
                w.id === id ? { ...w, visible: true, order: maxOrder + 1 } : w
            );
        });
    };

    const renderWidgetContent = (type: string) => {
        switch (type) {
            case 'cashflow':
                return <CashflowChart />;
            case 'budgets':
                return <BudgetSummary />;
            case 'accounts':
                return <AccountBalancesWidget />;
            case 'transactions':
                return <RecentTransactions />;
            case 'donut':
                return <ExpensesDonut />;
            case 'goals':
                return <GoalsSummary />;
            default:
                return <div style={{ padding: '2rem', textAlign: 'center' }}>Widget no disponible</div>;
        }
    };

    if (loading) {
        return (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)', fontSize: 'var(--fs-sm)' }}>
                Cargando panel de control...
            </div>
        );
    }

    const activeWidgets = widgets
        .filter((w) => w.visible)
        .sort((a, b) => a.order - b.order);

    const hiddenWidgets = widgets.filter((w) => !w.visible);

    return (
        <div>
            {/* Toolbar */}
            <div className={styles.toolbar}>
                {isEditMode ? (
                    <>
                        <span className={styles.editInfo}>
                            🔧 Modo Edición activo. Arrastra las tarjetas para ordenar, o usa las esquinas para cambiar el tamaño.
                        </span>
                        <div className={styles.toolbarActions}>
                            {hiddenWidgets.length > 0 && (
                                <button
                                    onClick={() => setIsCatalogOpen(true)}
                                    className={`${styles.btn} ${styles.btnSecondary}`}
                                    type="button"
                                >
                                    ➕ Añadir Widget ({hiddenWidgets.length})
                                </button>
                            )}
                            <button
                                onClick={resetLayout}
                                className={`${styles.btn} ${styles.btnSecondary}`}
                                type="button"
                                title="Restablecer cuadrícula por defecto"
                            >
                                🔄 Restablecer
                            </button>
                            <button
                                onClick={cancelEditing}
                                className={`${styles.btn} ${styles.btnDanger}`}
                                type="button"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={saveChanges}
                                className={`${styles.btn} ${styles.btnPrimary}`}
                                type="button"
                            >
                                Guardar cambios
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <span className={styles.editInfo}>
                            Personaliza el orden y tamaño de los elementos del dashboard a tu medida.
                        </span>
                        <button
                            onClick={startEditing}
                            className={`${styles.btn} ${styles.btnPrimary}`}
                            type="button"
                        >
                            ⚙️ Personalizar Dashboard
                        </button>
                    </>
                )}
            </div>

            {/* Widgets Grid Container */}
            <div className={styles.gridContainer}>
                {activeWidgets.map((w) => (
                    <WidgetWrapper
                        key={w.id}
                        id={w.id}
                        gridW={w.gridW}
                        gridH={w.gridH}
                        isEditMode={isEditMode}
                        onResize={handleResize}
                        onDragStart={handleDragStart}
                        onDragEnter={handleDragEnter}
                        onDragEnd={handleDragEnd}
                        onDelete={handleDelete}
                    >
                        {renderWidgetContent(w.type)}
                    </WidgetWrapper>
                ))}
            </div>

            {/* Catalog Modal */}
            {isCatalogOpen && (
                <div className={styles.modalOverlay} onClick={() => setIsCatalogOpen(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h4 className={styles.modalTitle}>Catálogo de Widgets</h4>
                            <button
                                className={styles.closeBtn}
                                onClick={() => setIsCatalogOpen(false)}
                                type="button"
                            >
                                &times;
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            {hiddenWidgets.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-light)' }}>
                                    Todos los widgets están activos en tu dashboard.
                                </div>
                            ) : (
                                <div className={styles.catalogList}>
                                    {hiddenWidgets.map((w) => {
                                        const info = WIDGET_INFO[w.type] || { desc: '', icon: '🧩' };
                                        return (
                                            <div key={w.id} className={styles.catalogItem}>
                                                <div className={styles.catalogItemInfo}>
                                                    <span className={styles.catalogItemTitle}>
                                                        {info.icon} {w.title}
                                                    </span>
                                                    <span className={styles.catalogItemDesc}>{info.desc}</span>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        handleAddWidget(w.id);
                                                        // Keep modal open if more are hidden, or close if empty
                                                        if (hiddenWidgets.length <= 1) {
                                                            setIsCatalogOpen(false);
                                                        }
                                                    }}
                                                    className={`${styles.btn} ${styles.btnPrimary}`}
                                                    type="button"
                                                >
                                                    Agregar
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
