"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Sidebar.module.css';

interface SidebarItem {
    key: string;
    label: string;
    href: string;
    icon: React.ReactNode;
}

const items: SidebarItem[] = [
    {
        key: 'dashboard',
        label: 'Dashboard',
        href: '/',
        icon: <><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>
    },
    {
        key: 'cuentas',
        label: 'Cuentas',
        href: '/cuentas',
        icon: <><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></>
    },
    {
        key: 'transacciones',
        label: 'Transacciones',
        href: '/transacciones',
        icon: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    },
    {
        key: 'presupuestos',
        label: 'Presupuestos',
        href: '/presupuestos',
        icon: <><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>
    },
    {
        key: 'metas',
        label: 'Metas',
        href: '/metas',
        icon: <><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>
    },
    {
        key: 'inversiones',
        label: 'Inversiones',
        href: '/inversiones',
        icon: <><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></>
    },
    {
        key: 'facturacion',
        label: 'Facturación',
        href: '/facturacion',
        icon: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></>
    },
    {
        key: 'reportes',
        label: 'Reportes',
        href: '/reportes',
        icon: <><rect x="3" y="14" width="3" height="6" rx="1"/><rect x="9" y="9" width="3" height="11" rx="1"/><rect x="15" y="4" width="3" height="16" rx="1"/></>
    },
    {
        key: 'integraciones',
        label: 'Integraciones',
        href: '/integraciones',
        icon: <><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/></>
    },
    {
        key: 'configuracion',
        label: 'Configuración',
        href: '/configuracion',
        icon: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>
    },
];

export const Sidebar: React.FC = () => {
    const pathname = usePathname();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = () => setIsDropdownOpen(false);
        if (isDropdownOpen) {
            document.addEventListener('click', handleClickOutside);
        }
        return () => document.removeEventListener('click', handleClickOutside);
    }, [isDropdownOpen]);

    const activeItem = items.find(item => {
        if (item.href === '/') return pathname === '/' || pathname === '/en' || pathname === '/es';
        return pathname.includes(item.href);
    })?.key || '';

    // Handle "perfil" active state
    const effectiveActive = pathname.includes('/perfil') ? 'configuracion' : activeItem;

    const planBoxes = {
        dashboard: {
            sub: 'Tu plan actual',
            text: 'Facturación mensual · Próximo cobro: 15 jun 2024',
            btnLabel: 'Gestionar plan',
        },
        default: {
            sub: null,
            text: 'Obtén más control, reportes avanzados y automatizaciones personalizadas.',
            btnLabel: 'Mejorar plan',
        },
    };

    const pb = activeItem === 'dashboard' ? planBoxes.dashboard : planBoxes.default;

    return (
        <aside className={styles.sidebarWrapper}>
            {/* Marca */}
            <div className={styles.sidebarBrand}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="14" width="4" height="7" rx="1.5" fill="#0A52F5"/>
                    <rect x="10" y="8" width="4" height="13" rx="1.5" fill="#0A52F5"/>
                    <rect x="17" y="3" width="4" height="18" rx="1.5" fill="#0A52F5"/>
                </svg>
                FinanzIA
            </div>

            {/* Menú de navegación */}
            <ul className={styles.sidebarMenu}>
                {items.map((item) => (
                    <li key={item.key}>
                        <Link 
                            href={item.href} 
                            className={`${styles.sidebarLink} ${effectiveActive === item.key ? styles.sidebarLinkActive : ''}`}
                        >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                 strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                {item.icon}
                            </svg>
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>

            {/* Plan box */}
            <div className={styles.planBox}>
                <div className={styles.planBoxTitle}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b" stroke="none">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                    Plan Pro
                </div>
                {pb.sub && <div style={{fontSize:'11px', color:'var(--color-primary)', fontWeight:600, marginBottom:'0.3rem'}}>{pb.sub}</div>}
                <div className={styles.planBoxText}>{pb.text}</div>
                <Link href="/mejorar-plan" className="btn btn-secondary"
                   style={{width:'100%', fontSize:'12px', padding:'0.5rem', justifyContent:'center', borderRadius:'var(--radius-sm)'}}>
                    {pb.btnLabel}
                </Link>
            </div>

            {/* Perfil + dropdown */}
            <div className={styles.profileWrap}>
                
                {/* Dropdown */}
                <div className={`${styles.profileDropdown} ${isDropdownOpen ? styles.profileDropdownOpen : ''}`} onClick={(e) => e.stopPropagation()}>
                    <div className={styles.dropdownHeader}>
                        <div className={styles.profileAvatar}>AL</div>
                        <div>
                            <div className={styles.profileName}>Alejandro López</div>
                            <div className={styles.profileEmail}>alejandro@correo.com</div>
                        </div>
                    </div>
                    <ul className={styles.dropdownMenu}>
                        <li className={styles.dropdownItem}>
                            <Link href="/perfil" style={{display:'flex', alignItems:'center', gap:'0.75rem', width:'100%'}}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                                </svg>
                                Mi perfil
                            </Link>
                        </li>
                        <li className={styles.dropdownItem}>
                            <Link href="/configuracion" style={{display:'flex', alignItems:'center', gap:'0.75rem', width:'100%'}}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                                </svg>
                                Notificaciones
                            </Link>
                        </li>
                        <div className={styles.dropdownDivider}></div>
                        <li className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>
                            </svg>
                            Cerrar sesión
                        </li>
                    </ul>
                </div>

                {/* Trigger */}
                <div 
                    className={`${styles.profileTrigger} ${isDropdownOpen ? styles.profileTriggerOpen : ''}`} 
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsDropdownOpen(!isDropdownOpen);
                    }}
                >
                    <div className={styles.profileMeta}>
                        <div className={styles.profileAvatar}>AL</div>
                        <div className={styles.profileInfo}>
                            <div className={styles.profileName}>Alejandro López</div>
                            <div className={styles.profileEmail}>alejandro@correo.com</div>
                        </div>
                    </div>
                    <svg className={styles.profileChevron} width="14" height="14" viewBox="0 0 24 24"
                         fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="6 9 12 15 18 9"/>
                    </svg>
                </div>
            </div>
        </aside>
    );
};
