"use client";

import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import styles from './Modal.module.css';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    size?: 'small' | 'medium' | 'large' | 'xlarge';
}

export function Modal({ 
    isOpen, 
    onClose, 
    title, 
    children, 
    footer, 
    size = 'small' 
}: ModalProps) {
    const [mounted, setMounted] = useState(false);
    const overlayRef = useRef<HTMLDivElement>(null);
    const mouseDownOnOverlayRef = useRef(false);

    const handleMouseDown = (e: React.MouseEvent) => {
        mouseDownOnOverlayRef.current = e.target === overlayRef.current;
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        if (mouseDownOnOverlayRef.current && e.target === overlayRef.current) {
            onClose();
        }
    };


    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const sizeClass = styles[`size${size.charAt(0).toUpperCase() + size.slice(1)}`] || styles.sizeSmall;

    const modalContent = (
        <div 
            ref={overlayRef}
            className={styles.overlay} 
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
        >

            <div
                className={`${styles.modalBox} ${sizeClass}`}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                <div className={styles.header}>
                    <h3 id="modal-title" className={styles.title}>{title}</h3>
                    <button className={styles.closeBtn} onClick={onClose} aria-label="Cerrar modal">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="18" y1="6" x2="6" y2="18"/>
                            <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                    </button>
                </div>
                <div className={styles.content}>
                    {children}
                </div>
                {footer && (
                    <div className={styles.footer}>
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );

    return mounted ? createPortal(modalContent, document.body) : null;
}
