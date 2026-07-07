"use client";

import React, { useState, useTransition } from 'react';
import styles from '@/features/integraciones/Integraciones.module.css';
import { Button } from '@/shared/ui/forms/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';
import { Header } from '@/shared/ui/layout/Header/Header';
import { TipBanner } from '@/shared/ui/feedback/TipBanner/TipBanner';
import { Badge } from '@/shared/ui/display/Badge/Badge';
import { toggleIntegrationAction } from '@/shared/services/actions';

interface Integration {
    id: string;
    name: string;
    type: 'bank' | 'app';
    connected: boolean;
    lastSync: string | null;
    logoBg: string;
    popular?: boolean;
}

const APP_DESCRIPTIONS: Record<string, string> = {
    sheets: 'Importa y exporta datos contables en tiempo real.',
    slack: 'Recibe notificaciones de presupuestos directamente.',
    mailchimp: 'Sincroniza tus facturas y clientes con campañas.',
    zapier: 'Conecta y automatiza flujos entre miles de apps.',
    stripe: 'Concilia cobros y facturas automáticamente.',
    paypal: 'Sincroniza saldos y cargos de PayPal.',
    airtable: 'Envía tus resúmenes financieros a bases de datos.',
    quickbooks: 'Sincroniza balances contables oficiales.'
};

interface IntegracionesClientWrapperProps {
    initialIntegrations: Integration[];
}

export function IntegracionesClientWrapper({ initialIntegrations }: IntegracionesClientWrapperProps) {
    const [integrations, setIntegrations] = useState<Integration[]>(initialIntegrations);
    const [isPending, startTransition] = useTransition();

    // Modal states
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState('');

    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);

    async function handleToggleConnection(id: string, currentStatus: boolean) {
        startTransition(async () => {
            try {
                const res = await toggleIntegrationAction(id, !currentStatus);
                if (res.isOk) {
                    const data = res.value;
                    setIntegrations(prev => prev.map(item => item.id === id ? { ...item, connected: !currentStatus, lastSync: data.lastSync } : item));

                    const message = !currentStatus
                        ? `La herramienta ${data.name} se ha conectado exitosamente y ha sincronizado tus datos.`
                        : `Se ha revocado el acceso de ${data.name}. Tus credenciales y datos sincronizados han sido eliminados de nuestros servidores.`;

                    setModalTitle(!currentStatus ? 'Conexión Exitosa' : 'Acceso Revocado');
                    setModalContent(message);
                    setIsInfoModalOpen(true);
                    setIsConfigOpen(false);
                } else {
                    throw new Error(res.error.message || 'Error al conectar');
                }
            } catch (error) {
                setModalTitle('Error');
                setModalContent(`No se pudo actualizar la integración: ${(error as Error).message}`);
                setIsInfoModalOpen(true);
            }
        });
    }

    function triggerInfoModal(title: string, content: string) {
        setModalTitle(title);
        setModalContent(content);
        setIsInfoModalOpen(true);
    }

    function openConfigModal(integration: Integration) {
        setSelectedIntegration(integration);
        setIsConfigOpen(true);
    }

    const bankIntegrations = integrations.filter(item => item.type === 'bank');
    const appIntegrations = integrations.filter(item => item.type === 'app');
    const activeConnectionsCount = integrations.filter(item => item.connected === true).length;

    return (
        <div className={styles.darkThemeContainer}>
            {/* Header */}
            <Header 
                greeting="Integraciones"
                subtitle="Conecta tus herramientas favoritas y automatiza tu gestión financiera."
                actions={
                    <>
                        <Button variant="secondary" onClick={() => triggerInfoModal('Ayuda de Integraciones', 'FinanzIA se conecta a tu banco de forma segura mediante APIs autorizadas y el protocolo Open Banking. Puedes consultar nuestra documentación.')} className={styles.helpBtn}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                            ¿Necesitas ayuda?
                        </Button>
                        <Button onClick={() => triggerInfoModal('Solicitar Integración', 'Envíanos el nombre del banco o app que deseas integrar. Nuestro equipo de desarrollo lo evaluará.')}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                            Solicitar integración
                        </Button>
                    </>
                }
            />

            {/* Grid Principal */}
            <div className={styles.mainGrid}>
                {/* Columna Izquierda */}
                <div className={styles.leftCol}>

                    {/* Hero Banner */}
                    <div className={styles.heroCard}>
                        <div>
                            <h2 className={styles.heroTitle}>Conecta tus herramientas, simplifica tus finanzas</h2>
                            <p className={styles.heroDesc}>Sincroniza cuentas bancarias, apps y servicios que ya usas para tener todo tu mundo financiero en un solo lugar.</p>
                            <button className={styles.heroBtn} onClick={() => triggerInfoModal('Guía del Sistema', 'Para configurar integraciones automáticas:\n\n1. Selecciona tu banco o aplicación de la lista.\n2. Haz clic en "Conectar".\n3. Serás redirigido para autorizar el acceso de lectura de forma segura.\n4. Tus transacciones se sincronizarán diariamente de manera automática.')}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                                Ver cómo funciona
                            </button>
                        </div>
                        {/* Ilustración puzzles */}
                        <div className={styles.heroIllustration}>
                            <svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg" width="200" height="120">
                                <path d="M30 60 Q30 40 50 40 L90 40 Q95 40 95 45 Q95 35 105 35 Q115 35 115 45 Q115 40 120 40 L120 80 Q120 85 115 85 Q105 85 105 75 Q105 85 95 85 Q95 90 90 90 L50 90 Q30 90 30 70 Z" fill="#10b981" opacity="0.85"/>
                                <path d="M118 50 Q118 45 123 45 L155 45 Q160 45 160 50 L160 80 Q160 85 155 85 Q145 85 145 75 Q145 85 135 85 Q125 85 125 75 Q125 85 120 85 L118 85 Z" fill="#0a52f5" opacity="0.7"/>
                                <path d="M145 20 Q145 15 150 15 L175 15 Q180 15 180 20 L180 42 Q180 47 175 47 Q165 47 165 37 Q165 47 155 47 Q145 47 145 37 Z" fill="#f59e0b" opacity="0.8"/>
                                <circle cx="118" cy="63" r="5" fill="white" stroke="#0a52f5" strokeWidth="2"/>
                            </svg>
                        </div>
                    </div>

                    {/* Bancos */}
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <h3 className={styles.sectionTitle}>Conecta tus cuentas</h3>
                            <a className={styles.sectionLink} onClick={() => triggerInfoModal('Conexiones Bancarias', 'Se admiten conexiones en tiempo real para la mayoría de los bancos de México, Argentina y Colombia.')}>Ver todas las conexiones</a>
                        </div>
                        <p className={styles.sectionDesc}>Sincroniza tus cuentas bancarias y tarjetas para importar transacciones automáticamente.</p>

                        <div className={styles.bankGrid}>
                            {bankIntegrations.map(bank => (
                                <div className={styles.bankCard} key={bank.id}>
                                    <div className={styles.bankHeader}>
                                        <div className={styles.bankLogo} style={{ backgroundColor: bank.logoBg }}>
                                             <span className={styles.bankLogoText}>{bank.name.substring(0, 4).toUpperCase()}</span>
                                        </div>
                                        <Badge variant={bank.connected === true ? 'success' : 'neutral'}>
                                            {bank.connected === true ? 'Conectado' : 'Disponible'}
                                        </Badge>
                                    </div>
                                    <div className={styles.bankName}>{bank.name}</div>
                                    <p className={styles.bankDesc}>Importa tus movimientos automáticamente de forma segura.</p>

                                    <div className={styles.bankFooter}>
                                        {bank.connected === true ? (
                                            <>
                                                <div className={styles.syncInfo}>
                                                    <span className={styles.syncLabel}>Última sincronización</span>
                                                    <span className={styles.syncTime}>{bank.lastSync || 'Hoy, 08:30 AM'}</span>
                                                </div>
                                                <button className={styles.settingsBtn} onClick={() => openConfigModal(bank)} aria-label="Configurar integración">
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82V9a1.65 1.65 0 0 0 1.51-1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                                                </button>
                                            </>
                                        ) : (
                                            <Button variant="outline" onClick={() => handleToggleConnection(bank.id, false)} className={styles.connectBankBtn}>
                                                Conectar cuenta
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {/* Card Conectar otro banco */}
                            <div className={styles.addBankCard} onClick={() => triggerInfoModal('Conectar Banco', 'Estableciendo túnel seguro con la pasarela de agregación bancaria de FinanzIA... Se abrirá un selector de más de 50 entidades.')}>
                                <div className={styles.addIcon}>+</div>
                                <div className={styles.addLabel}>Conectar otra cuenta</div>
                                <div className={styles.addSub}>Más de 50 bancos disponibles</div>
                            </div>
                        </div>
                    </div>

                    {/* Apps populares */}
                    <div className={styles.section}>
                        <h3 className={`${styles.sectionTitle} ${styles.sectionTitleApps}`}>Otras integraciones populares</h3>
                        <p className={styles.sectionDesc}>Conecta otras herramientas contables y de comunicación para tu día a día.</p>

                        <div className={styles.appsGrid}>
                            {appIntegrations.map(app => (
                                <div className={styles.appCard} key={app.id}>
                                    <div className={styles.appHeader}>
                                        <div className={styles.appLogo} style={{ backgroundColor: app.logoBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                             <span className={styles.appLogoText}>{app.name.substring(0, 2).toUpperCase()}</span>
                                        </div>
                                        <span className={styles.appName}>{app.name}</span>
                                        {app.popular && <Badge variant="primary">Popular</Badge>}
                                    </div>
                                    <p className={styles.appDesc}>
                                        {APP_DESCRIPTIONS[app.id] || 'Conecta y automatiza tus flujos financieros.'}
                                    </p>

                                    {app.connected === true ? (
                                        <button className={styles.connectedBtn} onClick={() => openConfigModal(app)}>
                                            Conectado
                                        </button>
                                    ) : (
                                        <button className={styles.connectBtn} onClick={() => handleToggleConnection(app.id, false)}>
                                            Conectar
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Security Banner */}
                    <TipBanner 
                        text="Tu seguridad es nuestra prioridad: Usamos encriptación bancaria de nivel 256 bits. Nunca almacenamos tus credenciales bancarias."
                        variant="info"
                        linkText="Leer más sobre seguridad"
                        onLinkClick={() => triggerInfoModal('Seguridad de Datos', 'Nuestra API cuenta con certificados de seguridad SOC2 e ISO-27001. Las conexiones son cifradas de punto a punto (HTTPS TLS 1.3).')}
                    />
                </div>

                {/* Columna Derecha */}
                <div className={styles.rightCol}>
                    {/* Resumen */}
                    <div className={styles.widgetCard}>
                        <h4 className={styles.widgetTitle}>Resumen de integraciones</h4>
                        <div className={styles.summaryList}>
                            <div className={styles.summaryItem}>
                                <div className={styles.summaryIcon} style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                                </div>
                                <span className={styles.summaryLabel}>Conexiones activas</span>
                                <span className={`${styles.summaryValue} ${styles.primary}`}>{activeConnectionsCount}</span>
                            </div>
                            <div className={styles.summaryItem}>
                                <div className={styles.summaryIcon} style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                                </div>
                                <span className={styles.summaryLabel}>Sincronizaciones (30 días)</span>
                                <span className={`${styles.summaryValue} ${styles.success}`}>152</span>
                            </div>
                            <div className={styles.summaryItem}>
                                <div className={styles.summaryIcon} style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/></svg>
                                </div>
                                <span className={styles.summaryLabel}>Transacciones importadas</span>
                                <span className={`${styles.summaryValue} ${styles.primary}`}>1,248</span>
                            </div>
                            <div className={styles.summaryItem}>
                                <div className={styles.summaryIcon} style={{ backgroundColor: 'rgba(244, 63, 94, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3"/></svg>
                                </div>
                                <span className={styles.summaryLabel}>Errores (30 días)</span>
                                <span className={`${styles.summaryValue} ${styles.warning}`}>2</span>
                            </div>
                        </div>
                    </div>

                    {/* Actividad */}
                    <div className={styles.widgetCard}>
                        <h4 className={styles.widgetTitle}>Actividad reciente</h4>
                        <div className={styles.activityList}>
                            <div className={styles.activityItem}>
                                <div className={styles.activityLogo} style={{ backgroundColor: '#004481' }}>BBVA</div>
                                <div className={styles.activityBody}>
                                    <div className={styles.activityName}>BBVA – Sincronización exitosa</div>
                                    <div className={styles.activityTime}>Hoy, 08:30 AM</div>
                                </div>
                                <Badge variant="success">Éxito</Badge>
                            </div>

                            <div className={styles.activityItem}>
                                <div className={styles.activityLogo} style={{ backgroundColor: '#ec0000' }}>SAN</div>
                                <div className={styles.activityBody}>
                                    <div className={styles.activityName}>Santander – Sincronización exitosa</div>
                                    <div className={styles.activityTime}>Hoy, 07:45 AM</div>
                                </div>
                                <Badge variant="success">Éxito</Badge>
                            </div>

                            <div className={styles.activityItem}>
                                <div className={styles.activityLogo} style={{ backgroundColor: '#c8102e' }}>BNM</div>
                                <div className={styles.activityBody}>
                                    <div className={styles.activityName}>Banamex – Sincronización exitosa</div>
                                    <div className={styles.activityTime}>Ayer, 11:20 PM</div>
                                </div>
                                <Badge variant="success">Éxito</Badge>
                            </div>

                            <div className={styles.activityItem}>
                                <div className={styles.activityLogo} style={{ backgroundColor: '#635bff' }}>STR</div>
                                <div className={styles.activityBody}>
                                    <div className={styles.activityName}>Stripe – Pago recibido</div>
                                    <div className={styles.activityTime}>15 may 2024, 02:34 PM</div>
                                </div>
                                <Badge variant="primary">Importado</Badge>
                            </div>
                        </div>
                        <a className={styles.seeAllLink} onClick={() => triggerInfoModal('Actividad Completa', 'Puedes descargar el log de sincronizaciones y Webhooks activos desde tu cuenta en la sección de desarrolladores.')}>
                            Ver toda la actividad
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={styles.seeAllIcon}><polyline points="9 18 15 12 9 6"/></svg>
                        </a>
                    </div>
                </div>
            </div>

            {/* Modal de Configuración de la Integración */}
            {selectedIntegration && (
                <Modal
                    isOpen={isConfigOpen}
                    onClose={() => setIsConfigOpen(false)}
                    title={`Configurar ${selectedIntegration.name}`}
                >
                    <div className={styles.modalInner}>
                        <div>
                            <p className={styles.modalTextPrimary}>
                                Integración activa de tipo <strong>{selectedIntegration.type === 'bank' ? 'Banco' : 'Aplicación'}</strong>.
                             </p>
                            <p className={styles.modalTextSecondary}>
                                Última sincronización exitosa registrada el: <strong>{selectedIntegration.lastSync || 'Hoy'}</strong>.
                            </p>
                        </div>

                        <div className={styles.modalActionsSection}>
                            <Button variant="secondary" onClick={() => triggerInfoModal('Forzar Sincronización', 'Sincronización en segundo plano iniciada... Tus saldos y movimientos se actualizarán en unos segundos.')}>
                                Sincronizar ahora
                            </Button>

                            <Button onClick={() => handleToggleConnection(selectedIntegration.id, true)} style={{ backgroundColor: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}>
                                Desconectar integración
                            </Button>
                        </div>

                        <div className={styles.modalFooterActions}>
                            <Button variant="secondary" onClick={() => setIsConfigOpen(false)}>Cerrar</Button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Modal de Información */}
            <Modal
                isOpen={isInfoModalOpen}
                onClose={() => setIsInfoModalOpen(false)}
                title={modalTitle}
                footer={<Button onClick={() => setIsInfoModalOpen(false)}>Aceptar</Button>}
            >
                <div className={styles.infoModalBody}>
                    <p>{modalContent}</p>
                </div>
            </Modal>
        </div>
    );
}
