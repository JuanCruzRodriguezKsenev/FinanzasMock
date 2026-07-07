"use client";

import React, { useRef, useState } from 'react';
import styles from './WidgetWrapper.module.css';

interface WidgetWrapperProps {
    id: string;
    gridW: number;
    gridH: number;
    isEditMode: boolean;
    onResize: (id: string, w: number, h: number) => void;
    onDragStart: (id: string) => void;
    onDragEnter: (id: string) => void;
    onDragEnd: () => void;
    onDelete: (id: string) => void;
    children: React.ReactNode;
}

export const WidgetWrapper: React.FC<WidgetWrapperProps> = ({
    id,
    gridW,
    gridH,
    isEditMode,
    onResize,
    onDragStart,
    onDragEnter,
    onDragEnd,
    onDelete,
    children
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleMouseDown = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!containerRef.current) return;

        const parent = containerRef.current.parentElement;
        if (!parent) return;

        // Fetch grid parameters dynamically
        const computedGap = parseFloat(window.getComputedStyle(parent).columnGap || '24');
        const gap = isNaN(computedGap) ? 24 : computedGap;
        const parentWidth = parent.clientWidth;
        const colWidth = (parentWidth - 5 * gap) / 6;

        const initialWidth = containerRef.current.clientWidth;
        const startX = e.clientX;

        let lastW = gridW;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const deltaX = moveEvent.clientX - startX;
            const targetWidth = initialWidth + deltaX;

            // Calculate grid spans based on pixel offset
            let newW = Math.round((targetWidth + gap) / (colWidth + gap));

            // Clamp between boundaries
            newW = Math.max(2, Math.min(6, newW));

            if (newW !== lastW) {
                lastW = newW;
                onResize(id, newW, gridH);
            }
        };

        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };

    const handleDragStart = (e: React.DragEvent) => {
        if (!isEditMode) {
            e.preventDefault();
            return;
        }
        setIsDragging(true);
        e.dataTransfer.effectAllowed = 'move';
        // Set drag image data transfer if needed
        e.dataTransfer.setData('text/plain', id);
        onDragStart(id);
    };

    const handleDragEnd = () => {
        setIsDragging(false);
        onDragEnd();
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        onDragEnter(id);
    };

    const style = {
        gridColumn: `span ${gridW}`,
    } as React.CSSProperties;

    const wrapperClasses = [
        styles.wrapper,
        isEditMode ? styles.editMode : '',
        isDragging ? styles.dragging : '',
    ].filter(Boolean).join(' ');

    return (
        <div
            ref={containerRef}
            style={style}
            className={wrapperClasses}
            draggable={isEditMode}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
        >
            {isEditMode && <div className={styles.dragHandleBar} />}
            
            {children}

            {isEditMode && (
                <>
                    <button
                        className={styles.deleteBtn}
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(id);
                        }}
                        title="Eliminar widget"
                        type="button"
                    >
                        &times;
                    </button>
                    <div
                        className={styles.resizeHandle}
                        onMouseDown={handleMouseDown}
                        title="Arrastrar para redimensionar"
                    >
                        <div className={styles.resizeHandleIcon} />
                    </div>
                </>
            )}
        </div>
    );
};
