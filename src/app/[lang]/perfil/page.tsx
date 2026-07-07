"use client";

import React, { useState, useEffect } from 'react';
import styles from '@/features/perfil/styles/Perfil.module.css';
import { Button } from '@/shared/ui/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';
import Link from 'next/link';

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

export default function PerfilPage() {
    const [profile, setProfile] = useState<ProfileData>({
        name: 'Alejandro López',
        email: 'alejandro@correo.com',
        phone: '+52 55 1234 5678',
        currency: 'Peso mexicano (MXN)',
        timezone: '(GMT-06:00) Ciudad de México',
        bio: 'Apasionado por las finanzas y la tecnología. Me gusta usar los datos para tomar mejores decisiones.',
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
                console.error("Error fetching profile", err);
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
                setModalTitle('Perfil Actualizado');
                setModalContent('Tu perfil de usuario se ha guardado correctamente.');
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

    const triggerActionModal = (title: string, content: string) => {
        setModalTitle(title);
        setModalContent(content);
        setIsModalOpen(true);
    };

    if (isLoading) {
        return (
            <div className={styles.darkThemeContainer} style={{ justifyContent: 'center', alignItems: 'center' }}>
                <p>Cargando perfil...</p>
            </div>
        );
    }

    return (
        <div className={styles.darkThemeContainer}>
            {/* Header */}
            <header className={styles.header}>
                <div>
                    <h1 className={styles.greeting}>Mi perfil</h1>
                    <p className={styles.subtitle}>Administra tu información personal y preferencias de cuenta.</p>
                </div>
            </header>

            {/* Layout 2 columnas */}
            <div className={styles.layout}>
                
                {/* Columna Izquierda */}
                <div className={styles.leftCol}>
                    {/* Información Personal */}
                    <div className={styles.card}>
                        <div className={styles.cardHeader}>
                            <h2 className={styles.cardTitle}>Información personal</h2>
                            <Button isLoading={isSaving} onClick={handleSave}>
                                Guardar cambios
                            </Button>
                        </div>

                        <div className={styles.infoBody}>
                            {/* Avatar */}
                            <div className={styles.avatarCol}>
                                <div className={styles.avatarWrap}>
                                    <div className={styles.avatar}>
                                        {profile.name ? profile.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() : 'AL'}
                                    </div>
                                    <button 
                                        className={styles.avatarEditBtn} 
                                        onClick={() => triggerActionModal('Foto de Perfil', 'Próximamente podrás subir imágenes JPG, PNG o GIF de hasta 2MB.')}
                                        aria-label="Cambiar foto"
                                    >
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                                    </button>
                                </div>
                                <div className={styles.avatarHint}>JPG, PNG o GIF. Máx. 2MB.</div>
                            </div>

                            {/* Formulario */}
                            <div className={styles.form}>
                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Nombre completo</label>
                                        <input 
                                            className={styles.input} 
                                            type="text" 
                                            value={profile.name} 
                                            onChange={(e) => handleChange('name', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Correo electrónico</label>
                                        <input 
                                            className={styles.input} 
                                            type="email" 
                                            value={profile.email} 
                                            onChange={(e) => handleChange('email', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className={`${styles.formRow} ${styles.twoCol}`}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Teléfono</label>
                                        <input 
                                            className={styles.input} 
                                            type="tel" 
                                            value={profile.phone} 
                                            onChange={(e) => handleChange('phone', e.target.value)}
                                        />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Idioma</label>
                                        <select className={styles.select}>
                                            <option value="es">Español</option>
                                            <option value="en">English</option>
                                            <option value="pt">Português</option>
                                        </select>
                                    </div>
                                </div>

                                <div className={`${styles.formRow} ${styles.twoCol}`}>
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

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Bio</label>
                                        <textarea 
                                            className={styles.textarea} 
                                            maxLength={200}
                                            value={profile.bio}
                                            onChange={(e) => handleChange('bio', e.target.value)}
                                            placeholder="Apasionado por las finanzas..."
                                        />
                                        <div className={styles.charCount}>
                                            {(profile.bio || '').length}/200
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Preferencias de la Aplicación */}
                    <div className={styles.card}>
                        <h2 className={styles.cardTitle} style={{ marginBottom: '0.25rem' }}>Preferencias de la aplicación</h2>
                        
                        <div className={styles.prefList}>
                            {/* Tema */}
                            <div className={styles.prefRow}>
                                <div className={styles.prefIcon} style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                                </div>
                                <div className={styles.prefBody}>
                                    <div className={styles.prefLabel}>Tema de la aplicación</div>
                                    <div className={styles.prefDesc}>Elige cómo quieres ver la plataforma.</div>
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

                            {/* Inicio de sesión rápido */}
                            <div className={styles.prefRow}>
                                <div className={styles.prefIcon} style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
                                </div>
                                <div className={styles.prefBody}>
                                    <div className={styles.prefLabel}>Inicio de sesión rápido</div>
                                    <div className={styles.prefDesc}>Mantenerme conectado en este navegador</div>
                                </div>
                                <label className={styles.toggle}>
                                    <input 
                                        type="checkbox" 
                                        checked={profile.fastLogin}
                                        onChange={(e) => handleChange('fastLogin', e.target.checked)}
                                    />
                                    <span className={styles.toggleSlider}></span>
                                </label>
                            </div>

                            {/* Vista predeterminada */}
                            <div className={styles.prefRow}>
                                <div className={styles.prefIcon} style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                                </div>
                                <div className={styles.prefBody}>
                                    <div className={styles.prefLabel}>Vista predeterminada</div>
                                    <div className={styles.prefDesc}>Página que se mostrará al iniciar sesión.</div>
                                </div>
                                <div className={styles.prefControl}>
                                    <select 
                                        className={styles.select} 
                                        value={profile.defaultView}
                                        onChange={(e) => handleChange('defaultView', e.target.value)}
                                    >
                                        <option value="Dashboard">Dashboard</option>
                                        <option value="Cuentas">Cuentas</option>
                                        <option value="Transacciones">Transacciones</option>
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

                            {/* Formato de fecha */}
                            <div className={styles.prefRow}>
                                <div className={styles.prefIcon} style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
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
                        </div>
                    </div>
                </div>

                {/* Columna Derecha */}
                <div className={styles.rightCol}>
                    {/* Cuenta y Plan */}
                    <div className={styles.widget}>
                        <h3 className={styles.widgetTitle}>Cuenta y plan</h3>

                        <div className={styles.planRow}>
                            <span className={styles.planKey}>Plan actual</span>
                            <span className={styles.planVal}><span className={styles.badgePro}>Pro</span></span>
                        </div>
                        <div className={styles.planRow}>
                            <span className={styles.planKey}>Próximo cobro</span>
                            <span className={styles.planVal}>15 jun 2024</span>
                        </div>
                        <div className={styles.planRow}>
                            <span className={styles.planKey}>Método de pago</span>
                            <span className={styles.planVal}>
                                <span className={styles.visaLogo}>VISA</span>
                                <span>•••• 4242</span>
                            </span>
                        </div>

                        <Link href="/mejorar-plan" className={styles.manageBtn} style={{ display: 'block', textDecoration: 'none' }}>
                            Administrar suscripción
                        </Link>
                    </div>

                    {/* Actividad de la Cuenta */}
                    <div className={styles.widget}>
                        <h3 className={styles.widgetTitle}>Actividad de la cuenta</h3>

                        <div className={styles.planRow}>
                            <span className={styles.planKey}>Miembro desde</span>
                            <span className={styles.planVal}>12 ene 2024</span>
                        </div>
                        <div className={styles.planRow}>
                            <span className={styles.planKey}>Último acceso</span>
                            <span className={styles.planVal}>31 may 2024, 08:30 AM</span>
                        </div>
                        <div className={styles.planRow}>
                            <span className={styles.planKey}>Sesiones activas</span>
                            <span className={`${styles.planVal} ${styles.activityValLink}`} onClick={() => triggerActionModal('Sesiones activas', 'Actualmente tienes 2 sesiones activas: Chrome (MacOS) y FinanzIA App (iOS). Puedes cerrar las sesiones no reconocidas.')}>2 dispositivos</span>
                        </div>

                        <button className={styles.activityBtn} onClick={() => triggerActionModal('Actividad Reciente', 'Últimos inicios de sesión desde Ciudad de México, México. Todo el tráfico se realiza mediante conexiones encriptadas SSL/TLS.')}>
                            Ver actividad reciente
                        </button>
                    </div>

                    {/* Exportar Datos */}
                    <div className={styles.widget}>
                        <h3 className={styles.widgetTitle}>Exportar mis datos</h3>
                        <p className={styles.exportDesc}>Descarga una copia de toda tu información y datos almacenados en FinanzIA.</p>
                        <button className={styles.exportBtn} onClick={() => triggerActionModal('Exportar Datos', 'Tu descarga de respaldo (JSON/CSV) está siendo procesada y se enviará a tu correo.')}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            Exportar datos
                        </button>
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
