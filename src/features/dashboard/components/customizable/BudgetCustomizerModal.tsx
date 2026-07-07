"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Modal } from '@/shared/ui/Modal/Modal';
import { Button } from '@/shared/ui/forms/Button/Button';
import { BudgetSummary } from '../BudgetSummary';
import { WidgetWrapper } from './WidgetWrapper';
import styles from './BudgetCustomizerModal.module.css';

interface BudgetCustomizerModalProps {
    isOpen: boolean;
    onClose: () => void;
    widgetId: string;
    isEditMode: boolean;
    onConfirm: (settings: { variant: string; linecap: string; iconSize: string; gridW?: number; gridH?: number }) => void;
    initialGridW?: number;
    initialGridH?: number;
    lang: string;
}

export function BudgetCustomizerModal({
    isOpen,
    onClose,
    widgetId,
    isEditMode,
    onConfirm,
    initialGridW,
    initialGridH,
    lang
}: BudgetCustomizerModalProps) {
    const isEs = lang === 'es';

    const [variant, setVariant] = useState<'donut_integrated' | 'linear_pure' | 'donut_multicategory'>('donut_integrated');
    const [linecap, setLinecap] = useState<'round' | 'mixed' | 'flat'>('round');
    const [iconSize, setIconSize] = useState<'large' | 'small' | 'hybrid'>('large');

    // Grid states
    const [gridW, setGridW] = useState(4);
    const [gridH, setGridH] = useState(6);

    // Simulation states
    const [isSimulating, setIsSimulating] = useState(false);
    const [customUsedPct, setCustomUsedPct] = useState(50);
    const [isAutoplay, setIsAutoplay] = useState(false);

    // Canvas scaling states
    const canvasRef = useRef<HTMLDivElement>(null);
    const [canvasWidth, setCanvasWidth] = useState(534);

    // Zoom states
    const [zoomMode, setZoomMode] = useState<'auto' | 'custom'>('auto');
    const [zoomScale, setZoomScale] = useState<number>(1.0);
    const maxWForVariant = variant === 'linear_pure' ? 4 : (variant === 'donut_multicategory' ? 3 : 6);
    const colW = (1140 - 11 * 20) / 12;
    const gap = 20;
    const maxWidgetVirtualWidth = maxWForVariant * colW + (maxWForVariant - 1) * gap;

    const activeScale = zoomMode === 'auto' ? Math.min(1.0, canvasWidth / maxWidgetVirtualWidth) : zoomScale;
    const virtualWidth = 1140;
    const virtualHeight = gridH * 37.5 + (gridH - 1) * 15;

    function handleZoomStep(dir: 'in' | 'out') {
        const steps = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.25, 1.5];
        const current = activeScale;
        
        let targetIdx = steps.findIndex(s => s > current);
        if (dir === 'out') {
            const reversed = [...steps].reverse();
            const found = reversed.find(s => s < current);
            if (found !== undefined) {
                targetIdx = steps.indexOf(found);
            } else {
                targetIdx = -1;
            }
        }
        
        const nextScale = steps[targetIdx] !== undefined ? steps[targetIdx] : (dir === 'in' ? 1.5 : 0.4);
        setZoomMode('custom');
        setZoomScale(nextScale);
    }


    useEffect(() => {
        if (!isOpen || !canvasRef.current) return;

        const updateWidth = () => {
            if (canvasRef.current) {
                const cs = window.getComputedStyle(canvasRef.current);
                const paddingLeft = parseFloat(cs.paddingLeft) || 32;
                const paddingRight = parseFloat(cs.paddingRight) || 32;
                setCanvasWidth(canvasRef.current.clientWidth - paddingLeft - paddingRight);
            }
        };

        const observer = new ResizeObserver(updateWidth);
        observer.observe(canvasRef.current);
        updateWidth();

        return () => observer.disconnect();
    }, [isOpen]);


    // Initialize state on open
    useEffect(() => {
        if (isOpen && widgetId) {
            setIsSimulating(false);
            setIsAutoplay(false);
            setCustomUsedPct(50);
            
            // Set size states (respect constraints)
            setGridW(initialGridW ? Math.max(3, initialGridW) : 4);
            setGridH(initialGridH ? Math.max(6, initialGridH) : 6);

            const savedStr = localStorage.getItem(`widget_settings_${widgetId}`);
            if (savedStr) {
                try {
                    const parsed = JSON.parse(savedStr);
                    if (parsed.variant) setVariant(parsed.variant);
                    if (parsed.linecap) setLinecap(parsed.linecap);
                    if (parsed.iconSize) setIconSize(parsed.iconSize);
                } catch (e) {
                    console.error("Error reading budget settings in modal", e);
                }
            } else {
                setVariant(widgetId.includes('compact') ? 'linear_pure' : 'donut_integrated');
                setLinecap('round');
                setIconSize('large');
            }
        }
    }, [isOpen, widgetId, initialGridW, initialGridH]);

    // Clamp dimensions dynamically when budget variant changes
    useEffect(() => {
        let maxW = 6;
        let maxH = 6;
        if (variant === 'linear_pure') {
            maxW = 4;
            maxH = 6;
        } else if (variant === 'donut_multicategory') {
            maxW = 3;
            maxH = 6;
        }
        setGridW((prev) => Math.max(3, Math.min(maxW, prev)));
        setGridH((prev) => Math.max(6, Math.min(maxH, prev)));
    }, [variant]);

    // Reestablecer a grande si el usuario cambia a modo lineal estando en modo híbrido
    useEffect(() => {
        if (variant === 'linear_pure' && iconSize === 'hybrid') {
            setIconSize('large');
        }
    }, [variant, iconSize]);

    // Autoplay effect


    useEffect(() => {
        if (!isAutoplay || !isSimulating) return;
        const interval = setInterval(() => {
            setCustomUsedPct((prev) => {
                const next = prev + 1;
                return next > 120 ? 0 : next;
            });
        }, 65);
        return () => clearInterval(interval);
    }, [isAutoplay, isSimulating]);

    // Active variant index based on selected variant state
    const activeIndex = useMemo(() => {
        if (variant === 'donut_integrated') return 0;
        if (variant === 'linear_pure') return 1;
        return 2;
    }, [variant]);

    // Navigate to previous/next variant slide
    function navigateVariant(direction: 'prev' | 'next') {
        const list: ('donut_integrated' | 'linear_pure' | 'donut_multicategory')[] = [
            'donut_integrated',
            'linear_pure',
            'donut_multicategory'
        ];
        let nextIdx = direction === 'next' ? activeIndex + 1 : activeIndex - 1;
        if (nextIdx >= 0 && nextIdx <= 2) {
            setVariant(list[nextIdx]);
        }
    }

    function handleConfirm() {
        onConfirm({ variant, linecap, iconSize, gridW, gridH });
    }

    // Calcular etiquetas y estados de límites
    const maxW = variant === 'linear_pure' ? 4 : (variant === 'donut_multicategory' ? 3 : 6);
    const isMinWidth = gridW === 3;
    const isMaxWidth = gridW === maxW;
    const isFixed = maxW === 3;

    let limitLabel = '';
    if (isEs) {
        if (isFixed) limitLabel = ' (Fijo)';
        else if (isMinWidth && isMaxWidth) limitLabel = ' (Límite)';
        else if (isMinWidth) limitLabel = ' (Mínimo)';
        else if (isMaxWidth) limitLabel = ' (Máximo)';
    } else {
        if (isFixed) limitLabel = ' (Fixed)';
        else if (isMinWidth && isMaxWidth) limitLabel = ' (Limit)';
        else if (isMinWidth) limitLabel = ' (Min)';
        else if (isMaxWidth) limitLabel = ' (Max)';
    }

    return (

        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="xlarge"
            title={isEs ? (isEditMode ? "Editar Widget de Presupuesto" : "Agregar Widget de Presupuesto") : (isEditMode ? "Edit Budget Widget" : "Add Budget Widget")}
        >
            <div className={styles.container}>
                {/* Left Panel: Sizing Settings & Simulator controls */}
                <div className={styles.leftCol}>
                    {/* Contextual Customizations */}
                    {variant !== 'donut_multicategory' ? (
                        <div className={styles.controlSection}>
                            <span className={styles.controlLabel}>{isEs ? '1. Tamaño de Iconos' : '1. Icon Sizing'}</span>
                            <div className={styles.buttonGroup}>
                                <button 
                                    className={`${styles.optionBtn} ${iconSize === 'large' ? styles.optionBtnActive : ''}`}
                                    onClick={() => setIconSize('large')}
                                    type="button"
                                >
                                    {isEs ? 'Grande' : 'Large'}
                                </button>
                                <button 
                                    className={`${styles.optionBtn} ${iconSize === 'small' ? styles.optionBtnActive : ''}`}
                                    onClick={() => setIconSize('small')}
                                    type="button"
                                >
                                    {isEs ? 'Chico' : 'Small'}
                                </button>
                                {variant !== 'linear_pure' && (
                                    <button 
                                        className={`${styles.optionBtn} ${iconSize === 'hybrid' ? styles.optionBtnActive : ''}`}
                                        onClick={() => setIconSize('hybrid')}
                                        type="button"
                                    >
                                        {isEs ? 'Híbrido' : 'Hybrid'}
                                    </button>
                                )}
                            </div>

                            <div className={styles.hybridHelperText}>
                                {isEs 
                                    ? "ℹ️ Híbrido: Se muestra chico en widgets angostos (ahorrando espacio) y grande en layouts anchos." 
                                    : "ℹ️ Hybrid: Shows small in narrow widgets (saving space) and large in wider layouts."}
                            </div>
                        </div>
                    ) : (
                        <div className={styles.controlSection}>
                            <span className={styles.controlLabel}>{isEs ? '1. Extremos de Arcos' : '1. Arc Ends (Linecap)'}</span>
                            <div className={styles.buttonGroup}>
                                <button 
                                    className={`${styles.optionBtn} ${linecap === 'round' ? styles.optionBtnActive : ''}`}
                                    onClick={() => setLinecap('round')}
                                    type="button"
                                >
                                    {isEs ? 'Redondeado' : 'Round'}
                                </button>
                                <button 
                                    className={`${styles.optionBtn} ${linecap === 'mixed' ? styles.optionBtnActive : ''}`}
                                    onClick={() => setLinecap('mixed')}
                                    type="button"
                                >
                                    {isEs ? 'Mixto' : 'Mixed'}
                                </button>
                                <button 
                                    className={`${styles.optionBtn} ${linecap === 'flat' ? styles.optionBtnActive : ''}`}
                                    onClick={() => setLinecap('flat')}
                                    type="button"
                                >
                                    {isEs ? 'Recto' : 'Flat'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Simulator */}
                    <div className={styles.simulatorCard}>
                        <div className={styles.simulatorHeader}>
                            <span className={styles.simulatorTitle}>
                                🔬 {isEs ? 'Simulador de Progreso' : 'Progress Simulator'}
                            </span>
                            <div className={styles.buttonGroup}>
                                <button 
                                    className={`${styles.autoplayBtn} ${!isSimulating ? styles.autoplayBtnActive : ''}`}
                                    onClick={() => {
                                        setIsSimulating(false);
                                        setIsAutoplay(false);
                                    }}
                                    type="button"
                                >
                                    {isEs ? 'Reales' : 'Real'}
                                </button>
                                <button 
                                    className={`${styles.autoplayBtn} ${isSimulating ? styles.autoplayBtnActive : ''}`}
                                    onClick={() => setIsSimulating(true)}
                                    type="button"
                                >
                                    {isEs ? 'Simular' : 'Simulate'}
                                </button>
                            </div>
                        </div>

                        {isSimulating && (
                            <div className={styles.sliderRow}>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="120" 
                                    value={customUsedPct} 
                                    onChange={(e) => {
                                        setCustomUsedPct(Number(e.target.value));
                                        setIsAutoplay(false);
                                    }}
                                    className={styles.slider}
                                />
                                <span className={styles.sliderVal}>{customUsedPct}%</span>
                                <button 
                                    className={`${styles.autoplayBtn} ${isAutoplay ? styles.autoplayBtnActive : ''}`}
                                    onClick={() => setIsAutoplay(!isAutoplay)}
                                    type="button"
                                >
                                    {isAutoplay ? '⏸️' : '▶️'}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Dynamic descriptions helper note */}
                    <div className={styles.sidebarHelperBlock}>
                        <div className={styles.helperHighlight}>
                            📌 {isEs 
                                ? "La variante y estilos activos aquí serán los que se guarden y muestren en tu dashboard." 
                                : "The active variant and styles here will be saved and shown on your dashboard."}
                        </div>
                        <div>
                            💡 {isEs 
                                ? "Navega las variantes con las flechas del widget. Arrastra cualquiera de sus bordes o esquinas para redimensionarlo." 
                                : "Navigate variants using the widget arrows. Drag any of its edges or corners to resize it."
                            }
                        </div>
                        <div>
                            ⚡ {isEs 
                                ? "Al ensancharlo (ancho ≥ 450px o 4 columnas), el diseño cambia a 2 columnas (gráfico + categorías) para optimizar el espacio." 
                                : "Widening it (width ≥ 450px or 4 columns) switches the layout to 2 columns (chart + categories) to optimize space."
                            }
                        </div>
                    </div>

                    {/* Action buttons (desktop version, at the bottom of left sidebar) */}
                    <div className={`${styles.actions} ${styles.desktopActions}`}>
                        <Button variant="secondary" onClick={onClose}>
                            {isEs ? 'Cancelar' : 'Cancel'}
                        </Button>
                        <Button variant="primary" onClick={handleConfirm}>
                            {isEs ? (isEditMode ? 'Guardar Cambios' : 'Agregar al Dashboard') : (isEditMode ? 'Save Changes' : 'Add to Dashboard')}
                        </Button>
                    </div>
                </div>

                {/* Right Panel: Simulated dashboard grid canvas containing resizable slide track viewport */}
                <div className={styles.rightCol}>

                    <div className={styles.previewHeaderRow}>
                        <h4 className={styles.previewTitle}>
                            {isEs ? 'Vista Previa en Cuadrícula' : 'Grid Live Preview'}
                        </h4>
                    </div>
                    <div ref={canvasRef} className={styles.canvas}>
                        {/* Controles de Zoom Flotantes */}
                        <div className={styles.floatingZoomCard}>
                            {/* Selector de Segmento Auto/Manual */}
                            <div className={styles.zoomToggleGroup}>
                                <button
                                    className={`${styles.zoomToggleBtn} ${zoomMode === 'auto' ? styles.zoomToggleBtnActive : ''}`}
                                    onClick={() => setZoomMode('auto')}
                                    type="button"
                                    title={isEs ? "Ajuste de escala automático" : "Automatic scale fit"}
                                >
                                    Auto
                                </button>
                                <button
                                    className={`${styles.zoomToggleBtn} ${zoomMode === 'custom' ? styles.zoomToggleBtnActive : ''}`}
                                    onClick={() => {
                                        setZoomMode('custom');
                                        // Inicializa el modo manual en la escala actual para evitar saltos
                                        setZoomScale(activeScale);
                                    }}
                                    type="button"
                                    title={isEs ? "Ajuste de escala manual" : "Manual scale fit"}
                                >
                                    Manual
                                </button>
                            </div>

                            {/* Controles Manuales Condicionales */}
                            {zoomMode === 'custom' && (
                                <div className={styles.manualControlsRow}>
                                    <button 
                                        className={styles.zoomBtn} 
                                        onClick={() => handleZoomStep('out')}
                                        disabled={activeScale <= 0.4}
                                        title={isEs ? "Alejar" : "Zoom out"}
                                        type="button"
                                    >
                                        ➖
                                    </button>
                                    <span className={styles.zoomPct}>
                                        {Math.round(activeScale * 100)}%
                                    </span>
                                    <button 
                                        className={styles.zoomBtn} 
                                        onClick={() => handleZoomStep('in')}
                                        disabled={activeScale >= 1.5}
                                        title={isEs ? "Acercar" : "Zoom in"}
                                        type="button"
                                    >
                                        ➕
                                    </button>
                                    <button 
                                        className={`${styles.zoomModeBtn} ${zoomScale === 1.0 ? styles.zoomModeBtnActive : ''}`}
                                        onClick={() => setZoomScale(1.0)}
                                        title={isEs ? "Tamaño real de Dashboard (100%)" : "Real Dashboard size (100%)"}
                                        type="button"
                                    >
                                        100%
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Dynamic scaled layout height wrapper */}
                        <div className={styles.scaledViewportWrapper}>
                            <div 
                                className={styles.gridMock}
                                style={{
                                    width: `${virtualWidth}px`,
                                    height: `${virtualHeight}px`,
                                    position: 'absolute',
                                    left: '50%',
                                    top: '50%',
                                    transform: `translate(-50%, -50%) scale(${activeScale})`,
                                    transformOrigin: 'center center',
                                    flexShrink: 0
                                }}
                            >
                                <WidgetWrapper
                                    id={widgetId}
                                    gridW={gridW}
                                    gridH={gridH}
                                    minW={3}
                                    maxW={variant === 'linear_pure' ? 4 : (variant === 'donut_multicategory' ? 3 : 6)}
                                    minH={6}
                                    maxH={6}
                                    isEditMode={true}
                                    showActions={false}
                                    allowDrag={false}
                                    centerInGrid={true}
                                    onResize={(id, w) => setGridW(w)}
                                    onResizeHeight={(id, h) => setGridH(h)}
                                    onDragStart={() => {}}
                                    onDragEnter={() => {}}
                                    onDragEnd={() => {}}
                                    onDelete={() => {}}
                                >
                                    {/* Lateral Navigation Carousel Arrows INSIDE resizable widget wrapper */}
                                    {activeIndex > 0 && (
                                        <button 
                                            className={`${styles.widgetNavArrow} ${styles.widgetArrowLeft}`}
                                            onClick={() => navigateVariant('prev')}
                                            type="button"
                                            title={isEs ? "Variante anterior" : "Previous variant"}
                                        >
                                            &#10094;
                                        </button>
                                    )}

                                    {/* Viewport containing sliding track */}
                                    <div className={styles.carouselViewport}>
                                        <div 
                                            className={styles.carouselTrack}
                                            style={{
                                                transform: `translateX(-${activeIndex * 33.33333}%)`
                                            }}
                                        >
                                            {/* Slide 0: Donut Integrated */}
                                            <div className={styles.carouselSlide}>
                                                <BudgetSummary 
                                                    variant="donut_integrated"
                                                    linecap={linecap}
                                                    iconSizeProp={iconSize}
                                                    customUsedPct={isSimulating ? customUsedPct : undefined}
                                                />
                                            </div>
                                            {/* Slide 1: Linear Pure */}
                                            <div className={styles.carouselSlide}>
                                                <BudgetSummary 
                                                    variant="linear_pure"
                                                    linecap={linecap}
                                                    iconSizeProp={iconSize}
                                                    customUsedPct={isSimulating ? customUsedPct : undefined}
                                                />
                                            </div>
                                            {/* Slide 2: Donut Multicategory */}
                                            <div className={styles.carouselSlide}>
                                                <BudgetSummary 
                                                    variant="donut_multicategory"
                                                    linecap={linecap}
                                                    iconSizeProp={iconSize}
                                                    customUsedPct={isSimulating ? customUsedPct : undefined}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {activeIndex < 2 && (
                                        <button 
                                            className={`${styles.widgetNavArrow} ${styles.widgetArrowRight}`}
                                            onClick={() => navigateVariant('next')}
                                            type="button"
                                            title={isEs ? "Variante siguiente" : "Next variant"}
                                        >
                                            &#10095;
                                        </button>
                                    )}
                                </WidgetWrapper>

                                </div>
                            </div>
                        </div>

                        {/* Action buttons (mobile version, flows below canvas) */}
                        <div className={`${styles.actions} ${styles.mobileActions}`}>
                            <Button variant="secondary" onClick={onClose}>
                                {isEs ? 'Cancelar' : 'Cancel'}
                            </Button>
                            <Button variant="primary" onClick={handleConfirm}>
                                {isEs ? (isEditMode ? 'Guardar Cambios' : 'Agregar al Dashboard') : (isEditMode ? 'Save Changes' : 'Add to Dashboard')}
                            </Button>
                        </div>
                    </div>
                </div>
            </Modal>

    );
}
