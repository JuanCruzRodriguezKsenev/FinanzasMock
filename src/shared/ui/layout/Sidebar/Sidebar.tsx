"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Sidebar.module.css';
import { useProfile } from '@/features/profile/hooks/useProfile';
import { logoutAction } from '@/features/auth/actions/logout';

interface SidebarItem {
    key: string;
    label: string;
    path: string; // path relativo sin lang
    icon: React.ReactNode;
}

interface SidebarProps {
    lang: string;
}

const items: SidebarItem[] = [
    {
        key: 'dashboard',
        label: 'Dashboard',
        path: '',
        icon: <><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>
    },
    {
        key: 'cuentas',
        label: 'Cuentas',
        path: '/cuentas',
        icon: <><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></>
    },
    {
        key: 'tarjetas',
        label: 'Tarjetas',
        path: '/tarjetas',
        icon: <><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><rect width="3" height="3" x="6" y="14" rx="0.5"/></>
    },
    {
        key: 'transacciones',
        label: 'Transacciones',
        path: '/transacciones',
        icon: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    },
    {
        key: 'presupuestos',
        label: 'Presupuestos',
        path: '/presupuestos',
        icon: <><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>
    },
    {
        key: 'metas',
        label: 'Metas',
        path: '/metas',
        icon: <><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>
    },
    {
        key: 'contactos',
        label: 'Contactos',
        path: '/contactos',
        icon: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>
    },
    {
        key: 'deudas',
        label: 'Deudas',
        path: '/deudas',
        icon: <><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/><path d="M19 5 5 19"/></>
    },
    {
        key: 'patrimonio',
        label: 'Patrimonio',
        path: '/patrimonio',
        icon: <><path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z"/><path d="M3 9V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4"/><circle cx="12" cy="15" r="2"/></>
    },
    {
        key: 'inversiones',
        label: 'Inversiones',
        path: '/inversiones',
        icon: <><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></>
    },
    {
        key: 'facturacion',
        label: 'Facturación',
        path: '/facturacion',
        icon: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></>
    },
    {
        key: 'reportes',
        label: 'Reportes',
        path: '/reportes',
        icon: <><rect x="3" y="14" width="3" height="6" rx="1"/><rect x="9" y="9" width="3" height="11" rx="1"/><rect x="15" y="4" width="3" height="16" rx="1"/></>
    },
    {
        key: 'subscriptions',
        label: 'Suscripciones',
        path: '/subscriptions',
        icon: <><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="M18 22a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M18 16v2h1.5"/></>
    },
    {
        key: 'integraciones',
        label: 'Integraciones',
        path: '/integraciones',
        icon: <><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/></>
    },
    {
        key: 'configuracion',
        label: 'Configuración',
        path: '/configuracion',
        icon: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>
    },
];

const translations: Record<string, Record<string, string>> = {
    es: {
        dashboard: 'Dashboard',
        cuentas: 'Cuentas',
        tarjetas: 'Tarjetas',
        transacciones: 'Transacciones',
        presupuestos: 'Presupuestos',
        metas: 'Metas',
        contactos: 'Contactos',
        deudas: 'Deudas',
        patrimonio: 'Patrimonio',
        inversiones: 'Inversiones',
        facturacion: 'Facturación',
        reportes: 'Reportes',
        subscriptions: 'Suscripciones',
        integraciones: 'Integraciones',
        configuracion: 'Configuración',
        myProfile: 'Mi perfil',
        notifications: 'Notificaciones',
        logout: 'Cerrar sesión',
        currentPlan: 'Tu plan actual',
    },
    en: {
        dashboard: 'Dashboard',
        cuentas: 'Accounts',
        tarjetas: 'Cards',
        transacciones: 'Transactions',
        presupuestos: 'Budgets',
        metas: 'Goals',
        contactos: 'Contacts',
        deudas: 'Debts',
        patrimonio: 'Wealth',
        inversiones: 'Investments',
        facturacion: 'Billing',
        reportes: 'Reports',
        subscriptions: 'Subscriptions',
        integraciones: 'Integrations',
        configuracion: 'Settings',
        myProfile: 'My profile',
        notifications: 'Notifications',
        logout: 'Log out',
        currentPlan: 'Your current plan',
    }
};

export function Sidebar({ lang }: SidebarProps) {
    const pathname = usePathname();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isOpen, setIsOpen] = useState(false); // Estado para abrir/cerrar menú móvil
    const { profile } = useProfile();

    // Cerrar dropdown al hacer click fuera
    useEffect(() => {
        const handleClickOutside = () => setIsDropdownOpen(false);
        if (isDropdownOpen) {
            document.addEventListener('click', handleClickOutside);
        }
        return () => document.removeEventListener('click', handleClickOutside);
    }, [isDropdownOpen]);

    // Prevenir scroll en el fondo cuando el menú móvil está abierto
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    // Determinar item activo comparando pathname con rutas prefijadas por lang
    const activeItem = items.find(item => {
        const fullHref = `/${lang}${item.path}`;
        if (item.path === '') return pathname === `/${lang}` || pathname === `/${lang}/`;
        return pathname.startsWith(fullHref);
    })?.key || 'dashboard';

    const effectiveActive = pathname.includes('/perfil') ? 'configuracion' : activeItem;

    const isDashboard = activeItem === 'dashboard';
    
    // Valores de perfil dinámicos o fallbacks seguros
    const name = profile?.name || 'Alejandro López';
    const email = profile?.email || 'alejandro@correo.com';
    const planName = profile?.planName || 'Pro';
    const planBilling = profile?.planBilling || 'mensual';
    const planNextCharge = profile?.planNextCharge || '15 jun 2024';

    const initials = name
        .split(' ')
        .map(n => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();

    const planText = isDashboard
        ? (lang === 'en'
            ? `Billed ${planBilling === 'mensual' ? 'monthly' : 'annually'} · Next charge: ${planNextCharge}`
            : `Facturación ${planBilling} · Próximo cobro: ${planNextCharge}`)
        : (lang === 'en'
            ? 'Get more control, advanced reports, and personalized automations.'
            : 'Obtén más control, reportes avanzados y automatizaciones personalizadas.');

    const planBtnLabel = isDashboard
        ? (lang === 'en' ? 'Manage plan' : 'Gestionar plan')
        : (lang === 'en' ? 'Upgrade plan' : 'Mejorar plan');

    const localized = translations[lang] || translations['es'];

    return (
        <>
            {/* Cabecera Móvil (visible solo en <= 768px) */}
            <div className={styles.mobileNavbar}>
                <button 
                    className={styles.menuToggle} 
                    onClick={() => setIsOpen(true)}
                    aria-label="Abrir menú"
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="3" x2="21" y1="12" y2="12"/>
                        <line x1="3" x2="21" y1="6" y2="6"/>
                        <line x1="3" x2="21" y1="18" y2="18"/>
                    </svg>
                </button>
                <div className={styles.mobileBrand}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <rect x="3" y="14" width="4" height="7" rx="1.5" fill="#0A52F5"/>
                        <rect x="10" y="8" width="4" height="13" rx="1.5" fill="#0A52F5"/>
                        <rect x="17" y="3" width="4" height="18" rx="1.5" fill="#0A52F5"/>
                    </svg>
                    <span>FinanzIA</span>
                </div>
                <div className={styles.mobileBrandSpacer} /> {/* Espaciador balanceador */}
            </div>

            {/* Backdrop de fondo móvil */}
            {isOpen && (
                <div 
                    className={styles.backdrop} 
                    onClick={() => setIsOpen(false)} 
                />
            )}

            {/* Contenedor del Sidebar */}
            <aside className={`${styles.sidebarWrapper} ${isOpen ? styles.sidebarWrapperOpen : ''}`}>
                
                {/* Botón de cierre para móvil */}
                <button 
                    className={styles.sidebarCloseBtn} 
                    onClick={() => setIsOpen(false)}
                    aria-label="Cerrar menú"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="18" x2="6" y1="6" y2="18"/>
                        <line x1="6" x2="18" y1="6" y2="18"/>
                    </svg>
                </button>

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
                    {items.map((item) => {
                        const href = `/${lang}${item.path}`;
                        const isActive = effectiveActive === item.key;
                        const labelText = localized[item.key] || item.label;
                        return (
                            <li key={item.key}>
                                <Link
                                    href={href}
                                    className={`${styles.sidebarLink} ${isActive ? styles.sidebarLinkActive : ''}`}
                                    onClick={() => setIsOpen(false)}
                                >
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        {item.icon}
                                    </svg>
                                    {labelText}
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                {/* Plan box */}
                <div className={styles.planBox}>
                    <div className={styles.planBoxTitle}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b" stroke="none">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                        </svg>
                        {lang === 'en' ? `${planName} Plan` : `Plan ${planName}`}
                    </div>
                    {isDashboard && (
                        <div className={styles.planBoxSub}>{localized.currentPlan}</div>
                    )}
                    <div className={styles.planBoxText}>{planText}</div>
                    <Link
                        href={`/${lang}/mejorar-plan`}
                        className={styles.planBoxBtn}
                        onClick={() => setIsOpen(false)}
                    >
                        {planBtnLabel}
                    </Link>
                </div>

                {/* Perfil + dropdown */}
                <div className={styles.profileWrap}>

                    {/* Dropdown */}
                    <div
                        className={`${styles.profileDropdown} ${isDropdownOpen ? styles.profileDropdownOpen : ''}`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className={styles.dropdownHeader}>
                            <div className={styles.profileAvatar}>{initials}</div>
                            <div>
                                <div className={styles.profileName}>{name}</div>
                                <div className={styles.profileEmail}>{email}</div>
                            </div>
                        </div>
                        <ul className={styles.dropdownMenu}>
                            <li className={styles.dropdownItem}>
                                <Link 
                                    href={`/${lang}/perfil`} 
                                    className={styles.dropdownLink}
                                    onClick={() => {
                                        setIsDropdownOpen(false);
                                        setIsOpen(false);
                                    }}
                                >
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                                    </svg>
                                    {localized.myProfile}
                                </Link>
                            </li>
                            <li className={styles.dropdownItem}>
                                <Link 
                                    href={`/${lang}/configuracion`} 
                                    className={styles.dropdownLink}
                                    onClick={() => {
                                        setIsDropdownOpen(false);
                                        setIsOpen(false);
                                    }}
                                >
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                                    </svg>
                                    {localized.notifications}
                                </Link>
                            </li>
                            <div className={styles.dropdownDivider}></div>
                            <li 
                                className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`}
                                onClick={() => logoutAction()}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>
                                </svg>
                                {localized.logout}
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
                            <div className={styles.profileAvatar}>{initials}</div>
                            <div className={styles.profileInfo}>
                                <div className={styles.profileName}>{name}</div>
                                <div className={styles.profileEmail}>{email}</div>
                            </div>
                        </div>
                        <svg className={styles.profileChevron} width="14" height="14" viewBox="0 0 24 24"
                             fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="6 9 12 15 18 9"/>
                        </svg>
                    </div>
                </div>
            </aside>
        </>
    );
}
