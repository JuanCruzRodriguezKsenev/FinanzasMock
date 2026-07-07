"use client";

import React, { useRef, useState, useCallback } from 'react';
import styles from './WidgetWrapper.module.css';

interface WidgetWrapperProps {
    id: string;
    gridW: number;
    gridH: number;
    minW?: number;
    maxW?: number;
    minH?: number;
    maxH?: number;
    isEditMode: boolean;
    onResize: (id: string, w: number) => void;
    onResizeHeight: (id: string, h: number) => void;
    onDragStart: (id: string) => void;
    onDragEnter: (id: string) => void;
    onDragEnd: () => void;
    onDelete: (id: string) => void;
    onEditSettings?: (id: string) => void;
    children: React.ReactNode;
    // Props opcionales para la reutilización del componente
    showActions?: boolean;
    allowDrag?: boolean;
    centerInGrid?: boolean;
}

export function WidgetWrapper({
    id, gridW, gridH, minW = 3, maxW, minH = 4, maxH = 20,
    isEditMode, onResize, onResizeHeight,
    onDragStart, onDragEnter, onDragEnd, onDelete, onEditSettings, children,
    showActions = true, allowDrag = true, centerInGrid = false
}: WidgetWrapperProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);
    const isResizingRef = useRef(false);
    const isDragAllowedRef = useRef(false);
    const pendingResizeRef = useRef<{ w: number; h: number } | null>(null);
    const rafRef = useRef<number>(0);
    const [isDragging, setIsDragging] = useState(false);
    const [resizeState, setResizeState] = useState<{
        direction: string;
        currentW: number;
        currentH: number;
        isAtMinW: boolean;
        isAtMaxW: boolean;
        isAtMinH: boolean;
        isAtMaxH: boolean;
    } | null>(null);

    // ── RESIZE (Soporte completo en 8 direcciones y esquinas) ────────────────
    const handleResizeMouseDown = useCallback((e: React.MouseEvent, direction: 'right' | 'left' | 'top' | 'bottom' | 'tl' | 'tr' | 'bl' | 'br') => {
        e.preventDefault();
        e.stopPropagation();
        if (!containerRef.current) return;

        isResizingRef.current = true;
        isDragAllowedRef.current = false;
        document.body.style.userSelect = 'none';
        
        if (['left', 'right'].includes(direction)) document.body.style.cursor = 'ew-resize';
        else if (['top', 'bottom'].includes(direction)) document.body.style.cursor = 'ns-resize';
        else if (['tl', 'br'].includes(direction)) document.body.style.cursor = 'nwse-resize';
        else if (['tr', 'bl'].includes(direction)) document.body.style.cursor = 'nesw-resize';

        const parent = containerRef.current.parentElement;
        if (!parent) return;

        const cs = window.getComputedStyle(parent);
        const gap = parseFloat(cs.columnGap) || 20;
        const rowGap = parseFloat(cs.rowGap) || 15;
        const ROW_H = 37.5;
        const colW = (parent.clientWidth - 11 * gap) / 12;

        const scaleX = parent.getBoundingClientRect().width / parent.offsetWidth || 1;
        const scaleY = parent.getBoundingClientRect().height / parent.offsetHeight || 1;

        const startX = e.clientX;
        const startY = e.clientY;
        const initW = containerRef.current.clientWidth;
        const initH = containerRef.current.clientHeight;

        setResizeState({
            direction,
            currentW: gridW,
            currentH: gridH,
            isAtMinW: gridW === minW,
            isAtMaxW: maxW ? gridW === maxW : false,
            isAtMinH: gridH === minH,
            isAtMaxH: maxH ? gridH === maxH : false,
        });

        const onMove = (ev: MouseEvent) => {
            const dx = (ev.clientX - startX) / scaleX;
            const dy = (ev.clientY - startY) / scaleY;
            
            let newW = gridW;

            const isWidthResizing = ['right', 'left', 'br', 'bl', 'tr', 'tl'].includes(direction);
            if (isWidthResizing) {
                const multiplier = ['left', 'bl', 'tl'].includes(direction) ? -1 : 1;
                const rawW = (initW + dx * multiplier + gap) / (colW + gap);

                const ALLOWED_WIDTHS = [3, 4, 6, 8, 12];
                // Filtramos preventivamente para asegurar que newW nunca esté fuera de minW / maxW
                const allowed = ALLOWED_WIDTHS.filter(w => w >= minW && (!maxW || w <= maxW));
                newW = allowed.reduce((closest, current) => {
                    return Math.abs(current - rawW) < Math.abs(closest - rawW) ? current : closest;
                }, allowed[0] || minW);
            }

            let newH = gridH;
            const isHeightResizing = ['bottom', 'top', 'br', 'bl', 'tr', 'tl'].includes(direction);
            if (isHeightResizing) {
                const multiplier = ['top', 'tr', 'tl'].includes(direction) ? -1 : 1;
                newH = Math.max(minH, Math.min(maxH, Math.round((initH + dy * multiplier + rowGap) / (ROW_H + rowGap))));
            }
            
            pendingResizeRef.current = { w: newW, h: newH };
            
            setResizeState({
                direction,
                currentW: newW,
                currentH: newH,
                isAtMinW: newW === minW,
                isAtMaxW: maxW ? newW === maxW : false,
                isAtMinH: newH === minH,
                isAtMaxH: maxH ? newH === maxH : false,
            });
            
            if (!rafRef.current) {
                rafRef.current = requestAnimationFrame(() => {
                    const pending = pendingResizeRef.current;
                    if (pending) {
                        const isWidth = ['right', 'left', 'br', 'bl', 'tr', 'tl'].includes(direction);
                        const isHeight = ['bottom', 'top', 'br', 'bl', 'tr', 'tl'].includes(direction);
                        if (isWidth) {
                            onResize(id, pending.w);
                        }
                        if (isHeight) {
                            onResizeHeight(id, pending.h);
                        }
                    }
                    rafRef.current = 0;
                });
            }
        };

        const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            document.body.style.userSelect = '';
            document.body.style.cursor = '';
            isResizingRef.current = false;
            setResizeState(null);
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current);
                rafRef.current = 0;
            }
            const pending = pendingResizeRef.current;
            if (pending) {
                const isWidth = ['right', 'left', 'br', 'bl', 'tr', 'tl'].includes(direction);
                const isHeight = ['bottom', 'top', 'br', 'bl', 'tr', 'tl'].includes(direction);
                if (isWidth) {
                    onResize(id, pending.w);
                }
                if (isHeight) {
                    onResizeHeight(id, pending.h);
                }
            }
            pendingResizeRef.current = null;
        };


        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
    }, [id, minW, maxW, minH, maxH, gridW, gridH, onResize, onResizeHeight]);

    // ── DRAG ──────────────────────────────────────────────────────────────
    const handleDragStart = useCallback((e: React.DragEvent) => {
        if (!isEditMode || isResizingRef.current || !isDragAllowedRef.current || !allowDrag) {
            e.preventDefault();
            return;
        }
        setIsDragging(true);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', id);
        onDragStart(id);
    }, [isEditMode, id, onDragStart, allowDrag]);

    const handleDragEnd = useCallback(() => {
        setIsDragging(false);
        isDragAllowedRef.current = false;
        onDragEnd();
    }, [onDragEnd]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }, []);

    const handleDragEnter = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        onDragEnter(id);
    }, [id, onDragEnter]);

    // ── RENDER ────────────────────────────────────────────────────────────
    const startCol = centerInGrid ? Math.floor((12 - gridW) / 2) + 1 : null;
    const wrapperStyle = {
        gridColumn: centerInGrid ? `${startCol} / span ${gridW}` : `span ${gridW}`,
        gridRow: `span ${gridH}`,
    } as React.CSSProperties;

    const hasReachedLimit = resizeState && (
        (['right', 'left'].includes(resizeState.direction) && (resizeState.isAtMinW || resizeState.isAtMaxW)) ||
        (['top', 'bottom'].includes(resizeState.direction) && (resizeState.isAtMinH || resizeState.isAtMaxH)) ||
        (['br', 'bl', 'tr', 'tl'].includes(resizeState.direction) && (resizeState.isAtMinW || resizeState.isAtMaxW || resizeState.isAtMinH || resizeState.isAtMaxH))
    );

    const wrapperClasses = [
        styles.wrapper,
        isEditMode ? styles.editMode : '',
        isDragging ? styles.dragging : '',
        resizeState ? styles.resizing : '',
        hasReachedLimit ? styles.limitingGlow : '',
    ].filter(Boolean).join(' ');


    return (
        <div
            ref={containerRef}
            style={wrapperStyle}
            className={wrapperClasses}
            draggable={isEditMode && !isResizingRef.current && allowDrag}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
        >
            {/* inner contiene el card + todos los handles, con overflow:hidden */}
            <div ref={innerRef} className={styles.inner}>
                {/* El card del widget como está, sin clonear */}
                <div className={styles.widgetCard}>
                    {children}
                </div>

                {isEditMode && showActions && (
                    <div
                        className={styles.dragHandleBar}
                        title="Arrastrar para mover"
                        onMouseDown={(e) => {
                            if (isResizingRef.current) return;
                            e.stopPropagation();
                            isDragAllowedRef.current = true;
                        }}
                    />
                )}

                {isEditMode && (
                    <>
                        {showActions && (
                            <div className={styles.actionPill}>
                                {onEditSettings && (
                                    <button
                                        className={styles.settingsBtn}
                                        onClick={(e) => { e.stopPropagation(); onEditSettings(id); }}
                                        title="Configurar widget"
                                        aria-label="Configurar widget"
                                        type="button"
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="3" />
                                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                        </svg>
                                    </button>
                                )}
                                {onEditSettings && <div className={styles.actionDivider} />}
                                <button
                                    className={styles.deleteBtn}
                                    onClick={(e) => { e.stopPropagation(); onDelete(id); }}
                                    title="Eliminar widget"
                                    aria-label="Eliminar widget"
                                    type="button"
                                    >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                        <line x1="10" y1="11" x2="10" y2="17" />
                                        <line x1="14" y1="11" x2="14" y2="17" />
                                    </svg>
                                </button>
                            </div>
                        )}

                        {/* Solo renderizar horizontal si minW !== maxW */}
                        {minW !== maxW && (
                            <>
                                <div
                                    className={styles.resizeHandleRight}
                                    onMouseDown={(e) => handleResizeMouseDown(e, 'right')}
                                    title="Arrastrar para cambiar ancho (Derecho)"
                                />
                                <div
                                    className={styles.resizeHandleLeft}
                                    onMouseDown={(e) => handleResizeMouseDown(e, 'left')}
                                    title="Arrastrar para cambiar ancho (Izquierdo)"
                                />
                            </>
                        )}
                        {/* Solo renderizar vertical si minH !== maxH */}
                        {minH !== maxH && (
                            <>
                                <div
                                    className={styles.resizeHandleBottom}
                                    onMouseDown={(e) => handleResizeMouseDown(e, 'bottom')}
                                    title="Arrastrar para cambiar alto (Inferior)"
                                />
                                <div
                                    className={styles.resizeHandleTop}
                                    onMouseDown={(e) => handleResizeMouseDown(e, 'top')}
                                    title="Arrastrar para cambiar alto (Superior)"
                                />
                            </>
                        )}
                        {/* Solo renderizar esquinas si ambos son variables */}
                        {minW !== maxW && minH !== maxH && (
                            <>
                                <div
                                    className={styles.resizeHandleCornerBR}
                                    onMouseDown={(e) => handleResizeMouseDown(e, 'br')}
                                    title="Arrastrar para cambiar tamaño (Inferior Derecho)"
                                />
                                <div
                                    className={styles.resizeHandleCornerBL}
                                    onMouseDown={(e) => handleResizeMouseDown(e, 'bl')}
                                    title="Arrastrar para cambiar tamaño (Inferior Izquierdo)"
                                />
                                <div
                                    className={styles.resizeHandleCornerTR}
                                    onMouseDown={(e) => handleResizeMouseDown(e, 'tr')}
                                    title="Arrastrar para cambiar tamaño (Superior Derecho)"
                                />
                                <div
                                    className={styles.resizeHandleCornerTL}
                                    onMouseDown={(e) => handleResizeMouseDown(e, 'tl')}
                                    title="Arrastrar para cambiar tamaño (Superior Izquierdo)"
                                />
                            </>
                        )}

                        
                    </>
                )}
            </div>

            {/* Tooltip flotante en tiempo real (fuera del overflow: clip) */}
            {isEditMode && resizeState && (
                <div className={`${styles.resizeTooltip} ${styles['tooltip' + resizeState.direction.toUpperCase()]} ${
                    (resizeState.isAtMinW || resizeState.isAtMaxW || resizeState.isAtMinH || resizeState.isAtMaxH) ? styles.tooltipLimit : ''
                }`}>
                    {(() => {
                        const { isAtMinW, isAtMaxW, isAtMinH, isAtMaxH, currentW, currentH, direction } = resizeState;
                        const isWLimit = ['right', 'left'].includes(direction) && (isAtMinW || isAtMaxW);
                        const isHLimit = ['top', 'bottom'].includes(direction) && (isAtMinH || isAtMaxH);
                        const isDiagLimit = ['br', 'bl', 'tr', 'tl'].includes(direction) && (isAtMinW || isAtMaxW || isAtMinH || isAtMaxH);
                        
                        if (isWLimit) return isAtMinW ? '⚠️ Mínimo' : '⚠️ Máximo';
                        if (isHLimit) return isAtMinH ? '⚠️ Mínimo' : '⚠️ Máximo';
                        if (isDiagLimit) return (isAtMinW || isAtMinH) ? '⚠️ Mínimo' : '⚠️ Máximo';
                        
                        return minH === maxH ? `${currentW} col` : `${currentW} × ${currentH}`;
                    })()}
                </div>
            )}
        </div>
    );
}
