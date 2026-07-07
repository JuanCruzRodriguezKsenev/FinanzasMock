"use client";

import React, { useState, useEffect } from 'react';
import styles from '@/features/facturacion/styles/Facturacion.module.css';
import { Button } from '@/shared/ui/Button/Button';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { Modal } from '@/shared/ui/Modal/Modal';

interface Invoice {
    id: string;
    client: string;
    date: string;
    due: string;
    status: 'Pagada' | 'Enviada' | 'Vencida' | 'Borrador' | 'Anulada';
    amount: number;
}

interface BillingData {
    metrics: {
        invoiced: number;
        collected: number;
        pending: number;
        count: number;
    };
    invoices: Invoice[];
}

export default function FacturacionPage() {
    const [billing, setBilling] = useState<BillingData>({
        metrics: { invoiced: 0, collected: 0, pending: 0, count: 0 },
        invoices: []
    });
    const [isLoading, setIsLoading] = useState(true);
    
    // Filters and search states
    const [searchQuery, setSearchQuery] = useState('');
    const [activeStatusFilter, setActiveStatusFilter] = useState('Todas');
    
    // Modal states
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState('');

    const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);
    const [newClient, setNewClient] = useState('');
    const [newAmount, setNewAmount] = useState('');
    const [newDue, setNewDue] = useState('');
    const [newStatus, setNewStatus] = useState<'Pagada' | 'Enviada' | 'Vencida' | 'Borrador'>('Enviada');
    const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);

    const fetchBillingData = () => {
        fetch('/api/billing')
            .then(res => res.json())
            .then(data => {
                if (data && !data.error) {
                    setBilling(data);
                }
                setIsLoading(false);
            })
            .catch(err => {
                console.error("Error fetching billing data", err);
                setIsLoading(false);
            });
    };

    useEffect(() => {
        fetchBillingData();
    }, []);

    const triggerInfoModal = (title: string, content: string) => {
        setModalTitle(title);
        setModalContent(content);
        setIsInfoModalOpen(true);
    };

    const handleCreateInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newClient || !newAmount) {
            triggerInfoModal('Error', 'Por favor, rellena el cliente y el monto.');
            return;
        }

        setIsCreatingInvoice(true);
        try {
            const res = await fetch('/api/billing', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    client: newClient,
                    amount: newAmount,
                    due: newDue,
                    status: newStatus
                })
            });

            if (res.ok) {
                // Reset form
                setNewClient('');
                setNewAmount('');
                setNewDue('');
                setNewStatus('Enviada');
                setIsNewInvoiceOpen(false);
                
                // Refresh data
                fetchBillingData();
                
                triggerInfoModal('Factura Creada', 'La factura se ha registrado y las métricas han sido actualizadas.');
            } else {
                const data = await res.json();
                throw new Error(data.error || 'Error al guardar factura');
            }
        } catch (error) {
            triggerInfoModal('Error', `No se pudo crear la factura: ${(error as Error).message}`);
        } finally {
            setIsCreatingInvoice(false);
        }
    };

    // Filter invoices based on status tab and search query
    const filteredInvoices = billing.invoices.filter(inv => {
        const matchesStatus = activeStatusFilter === 'Todas' || inv.status.toLowerCase() === activeStatusFilter.toLowerCase();
        const matchesSearch = inv.client.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              inv.id.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    // Pending invoices (Vencida or Enviada) for the right column list
    const pendingInvoicesList = billing.invoices.filter(inv => 
        inv.status === 'Vencida' || inv.status === 'Enviada'
    ).slice(0, 3);

    // Compute percentages for payments donut
    const totalMetrics = billing.metrics.collected + billing.metrics.pending; // approximate
    const collectedPct = totalMetrics > 0 ? Math.round((billing.metrics.collected / (billing.metrics.invoiced || 1)) * 100) : 81;
    const pendingPct = totalMetrics > 0 ? Math.round(((billing.metrics.pending * 0.7) / (billing.metrics.invoiced || 1)) * 100) : 13;
    const overduePct = 100 - collectedPct - pendingPct > 0 ? 100 - collectedPct - pendingPct : 6;

    if (isLoading) {
        return (
            <div className={styles.darkThemeContainer} style={{ justifyContent: 'center', alignItems: 'center' }}>
                <p>Cargando información de facturación...</p>
            </div>
        );
    }

    return (
        <div className={styles.darkThemeContainer}>
            {/* Header */}
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Facturación</h1>
                    <p className={styles.subtitle}>Gestiona tus facturas, clientes y cobros de manera eficiente.</p>
                </div>
                <div className={styles.headerActions}>
                    <Button variant="secondary" onClick={() => triggerInfoModal('Exportar Facturas', 'La exportación en formato Excel/PDF se ha enviado a tu correo.')}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                        Exportar
                    </Button>
                    <Button onClick={() => setIsNewInvoiceOpen(true)} icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>}>
                        Nueva factura
                    </Button>
                </div>
            </header>

            {/* Tarjetas de Métricas usando MetricCard genérico */}
            <div className={styles.metricsGrid}>
                <MetricCard 
                    title="Ingresos facturados" 
                    value={`$${billing.metrics.invoiced.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    trend={{ value: '18.6%', isPositive: true, label: 'vs. abr 2024' }}
                    icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>}
                    iconBg="rgba(16, 185, 129, 0.15)"
                    iconColor="#10b981"
                />

                <MetricCard 
                    title="Cobrado" 
                    value={`$${billing.metrics.collected.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    trend={{ value: '15.2%', isPositive: true, label: 'vs. abr 2024' }}
                    icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>}
                    iconBg="rgba(16, 185, 129, 0.15)"
                    iconColor="#10b981"
                />

                <MetricCard 
                    title="Pendiente de cobro" 
                    value={`$${billing.metrics.pending.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    trend={{ value: '5.8%', isPositive: false, label: 'vs. abr 2024' }} // isPositive false yields red trend, but label is vs abr
                    icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
                    iconBg="rgba(245, 158, 11, 0.15)"
                    iconColor="#f59e0b"
                />

                <MetricCard 
                    title="Facturas emitidas" 
                    value={billing.metrics.count}
                    trend={{ value: '+7', isPositive: true, label: 'vs. abr 2024' }}
                    icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>}
                    iconBg="rgba(59, 130, 246, 0.15)"
                    iconColor="#3b82f6"
                />
            </div>

            {/* Grid Principal */}
            <div className={styles.mainGrid}>
                {/* Columna Izquierda */}
                <div className={styles.leftCol}>
                    {/* Gráfico */}
                    <div className={styles.chartCard}>
                        <div className={styles.chartHeader}>
                            <div className={styles.chartTitle}>
                                Ingresos por facturación
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                            </div>
                            <div className={styles.periodSelect} onClick={() => triggerInfoModal('Período de Gráfico', 'Puedes filtrar el reporte de ingresos por año fiscal, trimestres o mensualmente.')}>
                                Este año
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                            </div>
                        </div>

                        <div className={styles.chartLegend}>
                            <div className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#10b981' }}></span> Cobrado</div>
                            <div className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#f59e0b' }}></span> Pendiente</div>
                            <div className={styles.legendItem}><span className={styles.legendDash}></span> Proyectado</div>
                        </div>

                        <div className={styles.chartWrapper}>
                            <div className={styles.yAxis}>
                                <span>$25k</span><span>$20k</span><span>$15k</span><span>$10k</span><span>$5k</span><span>$0</span>
                            </div>
                            <div className={styles.chartInner}>
                                <div className={styles.gridLines}>
                                    <div className={styles.gridLine}></div><div className={styles.gridLine}></div>
                                    <div className={styles.gridLine}></div><div className={styles.gridLine}></div>
                                    <div className={styles.gridLine}></div><div className={styles.gridLine}></div>
                                </div>
                                <div className={styles.barsRow}>
                                    {/* Ene */}
                                    <div className={styles.barGroup}>
                                        <div className={styles.barStack}>
                                            <div className={styles.barSegment} style={{ height: '8%', backgroundColor: '#f59e0b' }}></div>
                                            <div className={styles.barSegment} style={{ height: '28%', backgroundColor: '#10b981', borderRadius: '3px 3px 0 0' }}></div>
                                        </div>
                                    </div>
                                    {/* Feb */}
                                    <div className={styles.barGroup}>
                                        <div className={styles.barStack}>
                                            <div className={styles.barSegment} style={{ height: '10%', backgroundColor: '#f59e0b' }}></div>
                                            <div className={styles.barSegment} style={{ height: '32%', backgroundColor: '#10b981', borderRadius: '3px 3px 0 0' }}></div>
                                        </div>
                                    </div>
                                    {/* Mar */}
                                    <div className={styles.barGroup}>
                                        <div className={styles.barStack}>
                                            <div className={styles.barSegment} style={{ height: '9%', backgroundColor: '#f59e0b' }}></div>
                                            <div className={styles.barSegment} style={{ height: '35%', backgroundColor: '#10b981', borderRadius: '3px 3px 0 0' }}></div>
                                        </div>
                                    </div>
                                    {/* Abr */}
                                    <div className={styles.barGroup}>
                                        <div className={styles.barStack}>
                                            <div className={styles.barSegment} style={{ height: '14%', backgroundColor: '#f59e0b' }}></div>
                                            <div className={styles.barSegment} style={{ height: '52%', backgroundColor: '#10b981', borderRadius: '3px 3px 0 0' }}></div>
                                        </div>
                                    </div>
                                    {/* May */}
                                    <div className={styles.barGroup}>
                                        <div className={styles.barStack}>
                                            <div className={styles.barSegment} style={{ height: '12%', backgroundColor: '#f59e0b' }}></div>
                                            <div className={styles.barSegment} style={{ height: '60%', backgroundColor: '#10b981', borderRadius: '3px 3px 0 0' }}></div>
                                        </div>
                                    </div>
                                    {/* Jun */}
                                    <div className={styles.barGroup}>
                                        <div className={styles.barStack}>
                                            <div className={styles.barSegment} style={{ height: '16%', backgroundColor: '#f59e0b' }}></div>
                                            <div className={styles.barSegment} style={{ height: '68%', backgroundColor: '#10b981', borderRadius: '3px 3px 0 0' }}></div>
                                        </div>
                                    </div>
                                    {/* Jul proyectado */}
                                    <div className={styles.barGroup}>
                                        <div className={styles.barStack}>
                                            <div className={`${styles.barSegment} ${styles.proyectado}`} style={{ height: '72%' }}></div>
                                        </div>
                                    </div>
                                    {/* Ago proyectado */}
                                    <div className={styles.barGroup}>
                                        <div className={styles.barStack}>
                                            <div className={`${styles.barSegment} ${styles.proyectado}`} style={{ height: '76%' }}></div>
                                        </div>
                                    </div>
                                    {/* Sep proyectado */}
                                    <div className={styles.barGroup}>
                                        <div className={styles.barStack}>
                                            <div className={`${styles.barSegment} ${styles.proyectado}`} style={{ height: '78%' }}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className={styles.chartXAxis}>
                            <span>Ene</span><span>Feb</span><span>Mar</span><span>Abr</span><span>May</span><span>Jun</span><span>Jul</span><span>Ago</span><span>Sep</span>
                        </div>
                    </div>

                    {/* Tabla */}
                    <div className={styles.tableCard}>
                        <div className={styles.tableTop}>
                            <span className={styles.tableTitle}>Todas las facturas</span>
                            <div className={styles.tableControls}>
                                <div className={styles.searchBox}>
                                    <svg className={styles.searchIcon} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
                                    <input 
                                        type="text" 
                                        className={styles.searchInput} 
                                        placeholder="Buscar factura, cliente..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <button className={styles.filterBtn} onClick={() => triggerInfoModal('Filtros', 'Próximamente podrás filtrar facturas por fecha de emisión, rango de montos e importe neto.')}>
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    Filtros
                                </button>
                            </div>
                        </div>

                        {/* Status tabs */}
                        <div className={styles.statusTabs}>
                            {['Todas', 'Borrador', 'Enviada', 'Vencida', 'Pagada', 'Anulada'].map(tab => (
                                <button 
                                    key={tab}
                                    className={`${styles.statusTab} ${activeStatusFilter === tab ? styles.statusTabActive : ''}`}
                                    onClick={() => setActiveStatusFilter(tab)}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* Data table */}
                        <div className={styles.dataTableWrapper}>
                            <table className={styles.dataTable}>
                                <thead>
                                    <tr>
                                        <th>Factura</th>
                                        <th>Cliente</th>
                                        <th>Fecha</th>
                                        <th>Vencimiento</th>
                                        <th>Estado</th>
                                        <th>Monto</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredInvoices.length > 0 ? (
                                        filteredInvoices.map((inv, idx) => (
                                            <tr key={inv.id || idx}>
                                                <td className={styles.facturaNum}>{inv.id}</td>
                                                <td className={styles.clientName}>{inv.client}</td>
                                                <td className={styles.dateCell}>{inv.date}</td>
                                                <td className={styles.dateCell}>{inv.due}</td>
                                                <td>
                                                    <span className={`${styles.statusBadge} ${
                                                        inv.status === 'Pagada' ? styles.badgePagada :
                                                        inv.status === 'Enviada' ? styles.badgeEnviada :
                                                        inv.status === 'Vencida' ? styles.badgeVencida :
                                                        styles.badgeBorrador
                                                    }`}>
                                                        {inv.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={
                                                        inv.status === 'Pagada' ? styles.amountPaid :
                                                        inv.status === 'Enviada' ? styles.amountNeutral :
                                                        inv.status === 'Vencida' ? styles.amountOverdue :
                                                        styles.amountNeutral
                                                    }>
                                                        ${inv.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button className={styles.dotsBtn} onClick={() => triggerInfoModal(`Opciones - ${inv.id}`, `Acciones para la factura ${inv.id}: Duplicar, Cancelar, Descargar PDF, Enviar recordatorio.`)}>•••</button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                                                No se encontraron facturas con los filtros aplicados.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className={styles.pagination}>
                            <span className={styles.paginationInfo}>Mostrando {filteredInvoices.length} de {billing.invoices.length} facturas</span>
                            <div className={styles.paginationControls}>
                                <button className={`${styles.pageBtn} ${styles.pageBtnDisabled}`}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
                                </button>
                                <button className={`${styles.pageBtn} ${styles.pageBtnActive}`}>1</button>
                                <button className={styles.pageBtn}>2</button>
                                <button className={styles.pageBtn}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Columna Derecha */}
                <div className={styles.rightCol}>
                    {/* Resumen de pagos */}
                    <div className={styles.widgetCard}>
                        <div className={styles.widgetHeader}>
                            <div className={styles.widgetTitle}>
                                Resumen de pagos
                            </div>
                        </div>

                        <div className={styles.donutRow}>
                            <div className={styles.donutWrap}>
                                {/* SVG Donut */}
                                <svg className={styles.donutSvg} viewBox="0 0 110 110">
                                    <circle cx="55" cy="55" r="44" fill="none" stroke="#10b981" strokeWidth="12"
                                        strokeDasharray="223.9 52.6"
                                        strokeDashoffset="69.1"
                                        transform="rotate(-90 55 55)"/>
                                    <circle cx="55" cy="55" r="44" fill="none" stroke="#f59e0b" strokeWidth="12"
                                        strokeDasharray="35.9 240.6"
                                        strokeDashoffset="-154.8"
                                        transform="rotate(-90 55 55)"/>
                                    <circle cx="55" cy="55" r="44" fill="none" stroke="#f43f5e" strokeWidth="12"
                                        strokeDasharray="16.6 259.9"
                                        strokeDashoffset="-190.7"
                                        transform="rotate(-90 55 55)"/>
                                    <circle cx="55" cy="55" r="37" fill="#121824"/>
                                </svg>
                                <div className={styles.donutCenter}>
                                    <span className={styles.donutValue}>${billing.metrics.collected.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                                    <span className={styles.donutLabel}>Cobrado</span>
                                </div>
                            </div>

                            <div className={styles.paymentLegend}>
                                <div className={styles.paymentRow}>
                                    <div className={styles.paymentLeft}>
                                        <span className={styles.paymentDot} style={{ background: '#10b981' }}></span>
                                        Pagado
                                    </div>
                                    <div className={styles.paymentRight}>
                                        <span className={styles.paymentPct}>{collectedPct}%</span>
                                        <span className={styles.paymentVal}>${billing.metrics.collected.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                                    </div>
                                </div>
                                <div className={styles.paymentRow}>
                                    <div className={styles.paymentLeft}>
                                        <span className={styles.paymentDot} style={{ background: '#f59e0b' }}></span>
                                        Pendiente
                                    </div>
                                    <div className={styles.paymentRight}>
                                        <span className={styles.paymentPct}>{pendingPct}%</span>
                                        <span className={styles.paymentVal}>${billing.metrics.pending.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                                    </div>
                                </div>
                                <div className={styles.paymentRow}>
                                    <div className={styles.paymentLeft}>
                                        <span className={styles.paymentDot} style={{ background: '#f43f5e' }}></span>
                                        Vencido
                                    </div>
                                    <div className={styles.paymentRight}>
                                        <span className={styles.paymentPct}>{overduePct}%</span>
                                        <span className={styles.paymentVal}>$1,250</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button className={styles.detailBtn} onClick={() => triggerInfoModal('Resumen de Pagos', `Detalle acumulado: Cobrado: $${billing.metrics.collected.toLocaleString()}, Pendiente: $${billing.metrics.pending.toLocaleString()}.`)}>
                            Ver detalle de pagos
                        </button>
                    </div>

                    {/* Facturas pendientes */}
                    <div className={styles.widgetCard}>
                        <div className={styles.widgetHeader}>
                            <div className={styles.widgetTitle}>Facturas pendientes</div>
                            <a className={styles.widgetLink} onClick={() => setActiveStatusFilter('Vencida')}>Ver todas</a>
                        </div>

                        <div className={styles.pendingList}>
                            {pendingInvoicesList.map((inv, idx) => (
                                <div className={styles.pendingItem} key={inv.id || idx}>
                                    <div className={styles.clientAvatar} style={{ 
                                        backgroundColor: inv.status === 'Vencida' ? '#dc2626' : '#1d4ed8' 
                                    }}>
                                        {inv.client.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()}
                                    </div>
                                    <div className={styles.pendingBody}>
                                        <div className={styles.pendingName}>{inv.client}</div>
                                        <div className={styles.pendingNum}>{inv.id}</div>
                                    </div>
                                    <div className={styles.pendingRight}>
                                        <div className={styles.pendingAmount}>${inv.amount.toLocaleString()}</div>
                                        <div className={styles.pendingDue}>{inv.status === 'Vencida' ? 'Vencida' : `Vence: ${inv.due}`}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <a className={styles.seeAllLink} onClick={() => setActiveStatusFilter('Enviada')}>
                            Ver todas las pendientes
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginLeft: '3px' }}><line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                        </a>
                    </div>

                    {/* Acciones Rápidas */}
                    <div className={styles.widgetCard}>
                        <div className={styles.widgetHeader}>
                            <div className={styles.widgetTitle}>Acciones rápidas</div>
                        </div>

                        <div className={styles.quickActions}>
                            <div className={styles.quickItem} onClick={() => setIsNewInvoiceOpen(true)}>
                                <div className={styles.quickIcon} style={{ background: 'rgba(59, 130, 246, 0.15)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" x2="12" y1="11" y2="17"/><line x1="9" x2="15" y1="14" y2="14"/></svg>
                                </div>
                                <div className={styles.quickBody}>
                                    <div className={styles.quickName}>Nueva factura</div>
                                    <div className={styles.quickSub}>Crea y envía una nueva factura</div>
                                </div>
                            </div>
                            
                            <div className={styles.quickItem} onClick={() => triggerInfoModal('Nuevo Cliente', 'El módulo para agregar y gestionar clientes estará disponible próximamente en CRM.')}>
                                <div className={styles.quickIcon} style={{ background: 'rgba(16, 185, 129, 0.15)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                </div>
                                <div className={styles.quickBody}>
                                    <div className={styles.quickName}>Nuevo cliente</div>
                                    <div className={styles.quickSub}>Agrega un nuevo cliente</div>
                                </div>
                            </div>

                            <div className={styles.quickItem} onClick={() => triggerInfoModal('Productos y Servicios', 'Catálogo de conceptos de cobro recurrentes (honorarios, licencias, consultoría).')}>
                                <div className={styles.quickIcon} style={{ background: 'rgba(245, 158, 11, 0.15)' }}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
                                </div>
                                <div className={styles.quickBody}>
                                    <div className={styles.quickName}>Productos y servicios</div>
                                    <div className={styles.quickSub}>Gestiona tus productos y servicios</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal de Nueva Factura */}
            <Modal
                isOpen={isNewInvoiceOpen}
                onClose={() => setIsNewInvoiceOpen(false)}
                title="Nueva Factura"
            >
                <form onSubmit={handleCreateInvoice} className={styles.modalForm}>
                    <div className={styles.formGroup} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <label style={{ fontSize: 'var(--fs-xs)', color: '#94a3b8', fontWeight: 500 }}>Nombre del Cliente</label>
                        <input
                            type="text"
                            value={newClient}
                            onChange={(e) => setNewClient(e.target.value)}
                            placeholder="Ej. INNOVA Soluciones"
                            style={{ padding: '0.65rem 0.85rem', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-sm)', backgroundColor: '#1e293b', color: '#f8fafc' }}
                            required
                        />
                    </div>
                    <div className={styles.formGroup} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <label style={{ fontSize: 'var(--fs-xs)', color: '#94a3b8', fontWeight: 500 }}>Monto (MXN)</label>
                        <input
                            type="number"
                            value={newAmount}
                            onChange={(e) => setNewAmount(e.target.value)}
                            placeholder="Ej. 1500"
                            style={{ padding: '0.65rem 0.85rem', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-sm)', backgroundColor: '#1e293b', color: '#f8fafc' }}
                            required
                        />
                    </div>
                    <div className={styles.formGroup} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <label style={{ fontSize: 'var(--fs-xs)', color: '#94a3b8', fontWeight: 500 }}>Fecha de Vencimiento</label>
                        <input
                            type="text"
                            value={newDue}
                            onChange={(e) => setNewDue(e.target.value)}
                            placeholder="Ej. 30 jun 2024"
                            style={{ padding: '0.65rem 0.85rem', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-sm)', backgroundColor: '#1e293b', color: '#f8fafc' }}
                        />
                    </div>
                    <div className={styles.formGroup} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <label style={{ fontSize: 'var(--fs-xs)', color: '#94a3b8', fontWeight: 500 }}>Estado Inicial</label>
                        <select
                            value={newStatus}
                            onChange={(e) => setNewStatus(e.target.value as 'Enviada' | 'Pagada' | 'Vencida' | 'Borrador')}
                            style={{ padding: '0.65rem 0.85rem', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-sm)', backgroundColor: '#1e293b', color: '#f8fafc' }}
                        >
                            <option value="Enviada">Enviada</option>
                            <option value="Pagada">Pagada</option>
                            <option value="Vencida">Vencida</option>
                            <option value="Borrador">Borrador</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                        <Button type="button" variant="secondary" onClick={() => setIsNewInvoiceOpen(false)}>Cancelar</Button>
                        <Button type="submit" isLoading={isCreatingInvoice}>Crear Factura</Button>
                    </div>
                </form>
            </Modal>

            {/* Modal de Información Genérica */}
            <Modal 
                isOpen={isInfoModalOpen} 
                onClose={() => setIsInfoModalOpen(false)} 
                title={modalTitle}
                footer={<Button onClick={() => setIsInfoModalOpen(false)}>Aceptar</Button>}
            >
                <p>{modalContent}</p>
            </Modal>
        </div>
    );
}
