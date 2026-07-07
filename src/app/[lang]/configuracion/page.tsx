"use client";

import React, { useState, useEffect } from 'react';
import styles from '@/features/configuracion/styles/Configuracion.module.css';
import { Button } from '@/shared/ui/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';

interface ProfileData {
    name: string;
    email: string;
    phone: string;
    currency: string;
    timezone: string;
    bio: string;
    theme: string;
    defaultView: string;
    fastLogin: boolean;
    weeklyStart: string;
    dateFormat: string;
    numberFormat: string;
    roundAmounts: boolean;
    includeTransfers: boolean;
    defaultAccount: string;
}

export default function ConfiguracionPage() {
    const [activeTab, setActiveTab] = useState('Perfil');
    const [profile, setProfile] = useState<ProfileData>({
        name: 'Alejandro López',
        email: 'alejandro@correo.com',
        phone: '+52 55 1234 5678',
        currency: 'Peso mexicano (MXN)',
        timezone: '(GMT-06:00) Ciudad de México',
        bio: 'Apasionado por las finanzas y la tecnología.',
        theme: 'Oscuro',
        defaultView: 'Dashboard',
        fastLogin: true,
        weeklyStart: 'Lunes',
        dateFormat: 'DD/MM/YYYY',
        numberFormat: '1,234.56',
        roundAmounts: false,
        includeTransfers: true,
        defaultAccount: 'Cuenta Principal - BBVA'
    });

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState('');

    useEffect(() => {
        // Fetch configurations from /api/profile
        fetch('/api/profile')
            .then(res => res.json())
            .then(data => {
                if (data && !data.error) {
                    setProfile(prev => ({
                        ...prev,
                        ...data
                    }));
                }
                setIsLoading(false);
            })
            .catch(err => {
                console.error("Error fetching configuration profile", err);
                setIsLoading(false);
            });
    }, []);

    const handleChange = (field: keyof ProfileData, value: string | boolean) => {
        setProfile(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const res = await fetch('/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(profile)
            });
            const data = await res.json();
            if (res.ok) {
                setModalTitle('Cambios Guardados');
                setModalContent('Tu configuración se ha actualizado correctamente en el servidor.');
                setIsModalOpen(true);
            } else {
                throw new Error(data.error || 'Error al guardar');
            }
        } catch (error) {
            setModalTitle('Error');
            setModalContent(`No se pudieron guardar los cambios: ${(error as Error).message}`);
            setIsModalOpen(true);
        } finally {
            setIsSaving(false);
        }
    };

    const handleResetDefaults = () => {
        setProfile({
            name: 'Alejandro López',
            email: 'alejandro@correo.com',
            phone: '+52 55 1234 5678',
            currency: 'Peso mexicano (MXN)',
            timezone: '(GMT-06:00) Ciudad de México',
            bio: 'Apasionado por las finanzas y la tecnología.',
            theme: 'Claro',
            defaultView: 'Dashboard',
            fastLogin: true,
            weeklyStart: 'Lunes',
            dateFormat: 'DD/MM/YYYY',
            numberFormat: '1,234.56',
            roundAmounts: false,
            includeTransfers: true,
            defaultAccount: 'Cuenta Principal - BBVA'
        });
        setModalTitle('Valores Restaurados');
        setModalContent('Se han cargado los valores por defecto en el formulario. Recuerda hacer clic en "Guardar cambios" para confirmarlos.');
        setIsModalOpen(true);
    };

    const triggerActionModal = (title: string, content: string) => {
        setModalTitle(title);
        setModalContent(content);
        setIsModalOpen(true);
    };

    if (isLoading) {
        return (
            <div className={styles.darkThemeContainer} style={{ justifyContent: 'center', alignItems: 'center' }}>
                <p>Cargando configuración...</p>
            </div>
        );
    }

    const tabsList = ['Perfil', 'Preferencias', 'Categorías', 'Etiquetas', 'Seguridad', 'Notificaciones', 'Conexiones', 'Avanzado'];

    return (
        <div className={styles.darkThemeContainer}>
            {/* Header */}
            <header className={styles.header}>
                <div>
                    <h1 className={styles.greeting}>Configuración</h1>
                    <p className={styles.subtitle}>Administra tus preferencias, seguridad y personaliza tu experiencia.</p>
                </div>
                <div className={styles.actions}>
                    <Button variant="secondary" onClick={handleResetDefaults} style={{ gap: '0.5rem' }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/></svg>
                        Restaurar predeterminados
                    </Button>
                </div>
            </header>

            {/* Tabs */}
            <nav className={styles.tabs} role="tablist">
                {tabsList.map(tab => (
                    <button
                        key={tab}
                        className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
                        onClick={() => {
                            if (tab === 'Perfil') {
                                // Redirect or stay, but mockup allows tabs
                                setActiveTab(tab);
                            } else {
                                setActiveTab(tab);
                            }
                        }}
                    >
                        {tab}
                    </button>
                ))}
            </nav>

            {/* Layout 2 columnas */}
            <div className={styles.layout}>
                {/* Columna Izquierda */}
                <div className={styles.leftCol}>
                    {/* Información del Perfil */}
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div>
                                <h2 className={styles.sectionTitle}>Información del perfil</h2>
                                <p className={styles.sectionDesc}>Actualiza tu información personal y cómo quieres que se te identifique en FinanzIA.</p>
                            </div>
                            <Button isLoading={isSaving} onClick={handleSave} style={{ flexShrink: 0 }}>
                                Guardar cambios
                            </Button>
                        </div>

                        <div className={styles.profileBody}>
                            {/* Avatar */}
                            <div className={styles.avatarWrap}>
                                <div className={styles.avatar} style={{ background: 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)', fontSize: '2rem', color: 'white' }}>
                                    {profile.name ? profile.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() : 'AL'}
                                </div>
                                <button className={styles.avatarEdit} onClick={() => triggerActionModal('Cambiar foto', 'La funcionalidad de cambiar foto de perfil estará disponible próximamente.')} aria-label="Cambiar foto">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                                </button>
                            </div>

                            {/* Formulario */}
                            <div className={styles.formGrid}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Nombre completo</label>
                                    <input 
                                        className={styles.input} 
                                        type="text" 
                                        value={profile.name} 
                                        onChange={(e) => handleChange('name', e.target.value)}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Correo electrónico</label>
                                    <input 
                                        className={styles.input} 
                                        type="email" 
                                        value={profile.email} 
                                        onChange={(e) => handleChange('email', e.target.value)}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Moneda principal</label>
                                    <select 
                                        className={styles.select} 
                                        value={profile.currency}
                                        onChange={(e) => handleChange('currency', e.target.value)}
                                    >
                                        <option value="Peso mexicano (MXN)">Peso mexicano (MXN)</option>
                                        <option value="Dólar estadounidense (USD)">Dólar estadounidense (USD)</option>
                                        <option value="Euro (EUR)">Euro (EUR)</option>
                                        <option value="Peso argentino (ARS)">Peso argentino (ARS)</option>
                                    </select>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Zona horaria</label>
                                    <select 
                                        className={styles.select} 
                                        value={profile.timezone}
                                        onChange={(e) => handleChange('timezone', e.target.value)}
                                    >
                                        <option value="(GMT-06:00) Ciudad de México">(GMT-06:00) Ciudad de México</option>
                                        <option value="(GMT-05:00) Bogotá, Lima">(GMT-05:00) Bogotá, Lima</option>
                                        <option value="(GMT-03:00) Buenos Aires">(GMT-03:00) Buenos Aires</option>
                                        <option value="(GMT+00:00) Londres">(GMT+00:00) Londres</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Preferencias Generales */}
                    <div className={styles.section}>
                        <h2 className={styles.sectionTitle}>Preferencias generales</h2>
                        <p className={styles.sectionDesc}>Personaliza cómo funciona la plataforma para ti.</p>

                        <div className={styles.prefList}>
                            {/* Tema */}
                            <div className={styles.prefRow}>
                                <div className={styles.prefIcon} style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                                </div>
                                <div className={styles.prefBody}>
                                    <div className={styles.prefLabel}>Tema</div>
                                    <div className={styles.prefDesc}>Elige el tema de la aplicación.</div>
                                </div>
                                <div className={styles.prefControl}>
                                    <select 
                                        className={styles.select} 
                                        value={profile.theme}
                                        onChange={(e) => handleChange('theme', e.target.value)}
                                    >
                                        <option value="Claro">Claro</option>
                                        <option value="Oscuro">Oscuro</option>
                                        <option value="Sistema">Sistema</option>
                                    </select>
                                </div>
                            </div>

                            {/* Inicio de semana */}
                            <div className={styles.prefRow}>
                                <div className={styles.prefIcon} style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                                </div>
                                <div className={styles.prefBody}>
                                    <div className={styles.prefLabel}>Inicio de semana</div>
                                    <div className={styles.prefDesc}>Selecciona qué día inicia tu semana.</div>
                                </div>
                                <div className={styles.prefControl}>
                                    <select 
                                        className={styles.select} 
                                        value={profile.weeklyStart}
                                        onChange={(e) => handleChange('weeklyStart', e.target.value)}
                                    >
                                        <option value="Domingo">Domingo</option>
                                        <option value="Lunes">Lunes</option>
                                        <option value="Sábado">Sábado</option>
                                    </select>
                                </div>
                            </div>

                            {/* Formato de fecha */}
                            <div className={styles.prefRow}>
                                <div className={styles.prefIcon} style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                </div>
                                <div className={styles.prefBody}>
                                    <div className={styles.prefLabel}>Formato de fecha</div>
                                    <div className={styles.prefDesc}>Elige cómo se mostrarán las fechas.</div>
                                </div>
                                <div className={styles.prefControl}>
                                    <select 
                                        className={styles.select} 
                                        value={profile.dateFormat}
                                        onChange={(e) => handleChange('dateFormat', e.target.value)}
                                    >
                                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                                    </select>
                                </div>
                            </div>

                            {/* Formato de números */}
                            <div className={styles.prefRow}>
                                <div className={styles.prefIcon} style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                                </div>
                                <div className={styles.prefBody}>
                                    <div className={styles.prefLabel}>Formato de números</div>
                                    <div className={styles.prefDesc}>Define cómo se mostrarán los números y cantidades.</div>
                                </div>
                                <div className={styles.prefControl}>
                                    <select 
                                        className={styles.select} 
                                        value={profile.numberFormat}
                                        onChange={(e) => handleChange('numberFormat', e.target.value)}
                                    >
                                        <option value="1,234.56">1,234.56</option>
                                        <option value="1.234,56">1.234,56</option>
                                        <option value="1 234.56">1 234.56</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Configuración Financiera */}
                    <div className={styles.section}>
                        <h2 className={styles.sectionTitle}>Configuración financiera</h2>
                        <p className={styles.sectionDesc}>Define opciones clave para tu gestión financiera.</p>

                        <div className={styles.finGrid}>
                            <div className={styles.finGroup}>
                                <div className={styles.finLabel}>Método de cálculo de presupuesto</div>
                                <select className={styles.select}>
                                    <option value="expense">Basado en gastos — tus presupuestos.</option>
                                    <option value="income">Basado en ingresos</option>
                                    <option value="zero">Presupuesto base cero</option>
                                </select>
                            </div>

                            <div className={styles.finGroup}>
                                <div className={styles.toggleRow}>
                                    <div className={styles.toggleBody}>
                                        <div className={styles.finLabel}>Incluir transferencias en reportes</div>
                                        <div className={styles.finDesc}>Las transferencias entre cuentas se incluirán en tus reportes.</div>
                                    </div>
                                    <label className={styles.toggle}>
                                        <input 
                                            type="checkbox" 
                                            checked={profile.includeTransfers} 
                                            onChange={(e) => handleChange('includeTransfers', e.target.checked)}
                                        />
                                        <span className={styles.toggleSlider}></span>
                                    </label>
                                </div>
                            </div>

                            <div className={styles.finGroup}>
                                <div className={styles.toggleRow}>
                                    <div className={styles.toggleBody}>
                                        <div className={styles.finLabel}>Redondeo de importes</div>
                                        <div className={styles.finDesc}>Redondear montos a la unidad más cercana.</div>
                                    </div>
                                    <label className={styles.toggle}>
                                        <input 
                                            type="checkbox" 
                                            checked={profile.roundAmounts} 
                                            onChange={(e) => handleChange('roundAmounts', e.target.checked)}
                                        />
                                        <span className={styles.toggleSlider}></span>
                                    </label>
                                </div>
                            </div>

                            <div className={styles.finGroup}>
                                <div className={styles.finLabel}>Cuenta predeterminada</div>
                                <div className={styles.finDesc}>Cuenta que se seleccionará por defecto al crear transacciones.</div>
                                <select 
                                    className={styles.select}
                                    value={profile.defaultAccount}
                                    onChange={(e) => handleChange('defaultAccount', e.target.value)}
                                >
                                    <option value="Cuenta Principal - BBVA">Cuenta Principal - BBVA</option>
                                    <option value="Santander Nómina">Santander Nómina</option>
                                    <option value="Banamex Débito">Banamex Débito</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Columna Derecha */}
                <div className={styles.rightCol}>
                    {/* Seguridad de la Cuenta */}
                    <div className={styles.widget}>
                        <h2 className={styles.widgetTitle}>Seguridad de la cuenta</h2>
                        <p className={styles.widgetDesc}>Administra la seguridad y el acceso a tu cuenta.</p>

                        <div className={styles.widgetList}>
                            <div className={styles.widgetRow} onClick={() => triggerActionModal('Cambiar contraseña', 'Introduce tu contraseña actual y la nueva contraseña para actualizarla.')}>
                                <div className={styles.widgetIcon} style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                                </div>
                                <div className={styles.widgetRowBody}>
                                    <div className={styles.widgetRowLabel}>Cambiar contraseña</div>
                                    <div className={styles.widgetRowDesc}>Actualiza tu contraseña regularmente.</div>
                                </div>
                                <svg className={styles.widgetChevron} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                            </div>

                            <div className={styles.widgetRow} onClick={() => triggerActionModal('Autenticación de 2 factores', 'El doble factor de autenticación se encuentra activo mediante Google Authenticator.')}>
                                <div className={styles.widgetIcon} style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                                </div>
                                <div className={styles.widgetRowBody}>
                                    <div className={styles.widgetRowLabel}>Autenticación en dos pasos</div>
                                    <div className={styles.widgetRowDesc}>Tu cuenta está protegida.</div>
                                </div>
                                <span className={styles.badgeActive}>Activado</span>
                                <svg className={styles.widgetChevron} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                            </div>

                            <div className={styles.widgetRow} onClick={() => triggerActionModal('Sesiones activas', 'Actualmente tienes 2 sesiones activas en Chrome (MacOS) y FinanzIA App (iOS).')}>
                                <div className={styles.widgetIcon} style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                                </div>
                                <div className={styles.widgetRowBody}>
                                    <div className={styles.widgetRowLabel}>Sesiones activas</div>
                                    <div className={styles.widgetRowDesc}>Administra los dispositivos conectados.</div>
                                </div>
                                <svg className={styles.widgetChevron} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                            </div>
                        </div>
                    </div>

                    {/* Notificaciones widget */}
                    <div className={styles.widget}>
                        <h2 className={styles.widgetTitle}>Notificaciones</h2>
                        <p className={styles.widgetDesc}>Elige qué notificaciones quieres recibir.</p>

                        <div className={styles.notifList}>
                            <div className={styles.notifRow}>
                                <div className={styles.notifIcon} style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                                </div>
                                <div className={styles.notifBody}>
                                    <div className={styles.notifLabel}>Alertas de presupuesto</div>
                                    <div className={styles.notifDesc}>Cuando te acerques o excedas tus límites.</div>
                                </div>
                                <label className={`${styles.toggle} ${styles.sm}`}>
                                    <input type="checkbox" defaultChecked />
                                    <span className={styles.toggleSlider}></span>
                                </label>
                            </div>

                            <div className={styles.notifRow}>
                                <div className={styles.notifIcon} style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                                </div>
                                <div className={styles.notifBody}>
                                    <div className={styles.notifLabel}>Movimientos de cuenta</div>
                                    <div className={styles.notifDesc}>Notificaciones de nuevos movimientos.</div>
                                </div>
                                <label className={`${styles.toggle} ${styles.sm}`}>
                                    <input type="checkbox" defaultChecked />
                                    <span className={styles.toggleSlider}></span>
                                </label>
                            </div>

                            <div className={styles.notifRow}>
                                <div className={styles.notifIcon} style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                                </div>
                                <div className={styles.notifBody}>
                                    <div className={styles.notifLabel}>Recordatorios de metas</div>
                                    <div className={styles.notifDesc}>Actualizaciones sobre tus metas.</div>
                                </div>
                                <label className={`${styles.toggle} ${styles.sm}`}>
                                    <input type="checkbox" defaultChecked />
                                    <span className={styles.toggleSlider}></span>
                                </label>
                            </div>
                        </div>

                        <a className={styles.notifManage} onClick={() => triggerActionModal('Notificaciones avanzadas', 'Se te redirigirá a la pantalla de configuración de canales (SMS, Push, Email).')}>
                            Gestionar notificaciones
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                        </a>
                    </div>

                    {/* Datos y Privacidad */}
                    <div className={styles.widget}>
                        <h2 className={styles.widgetTitle}>Datos y privacidad</h2>
                        <p className={styles.widgetDesc}>Administra tus datos y privacidad.</p>

                        <div className={styles.widgetList}>
                            <div className={styles.widgetRow} onClick={() => triggerActionModal('Exportar Datos', 'Tu descarga de respaldo (JSON/CSV) está siendo procesada y se enviará a tu correo.')}>
                                <div className={styles.widgetIcon} style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                                </div>
                                <div className={styles.widgetRowBody}>
                                    <div className={styles.widgetRowLabel}>Exportar mis datos</div>
                                    <div className={styles.widgetRowDesc}>Descarga un respaldo de tu información.</div>
                                </div>
                                <svg className={styles.widgetChevron} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                            </div>

                            <div className={`${styles.widgetRow} ${styles.widgetRowDanger}`} onClick={() => triggerActionModal('Eliminar cuenta', '¿Estás seguro de que deseas eliminar tu cuenta de FinanzIA? Esta acción borrará todas tus transacciones, cuentas y datos de forma irreversible. Ponte en contacto con soporte si tienes dudas.')}>
                                <div className={styles.widgetIcon}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                                </div>
                                <div className={styles.widgetRowBody}>
                                    <div className={styles.widgetRowLabel}>Eliminar cuenta</div>
                                    <div className={styles.widgetRowDesc}>Elimina tu cuenta y todos tus datos.</div>
                                </div>
                                <svg className={styles.widgetChevron} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal de Información */}
            <Modal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                title={modalTitle}
                footer={<Button onClick={() => setIsModalOpen(false)}>Aceptar</Button>}
            >
                <p>{modalContent}</p>
            </Modal>
        </div>
    );
}
