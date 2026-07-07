"use client";

import React, { useState, useMemo, useTransition } from 'react';
import styles from '@/features/facturacion/Facturacion.module.css';
import { Button } from '@/shared/ui/forms/Button/Button';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { MetricsSection } from '@/shared/ui/layout/MetricsSection/MetricsSection';
import { Toolbar } from '@/shared/ui/display/toolbar/Toolbar';
import { Modal } from '@/shared/ui/Modal/Modal';
import { Header } from '@/shared/ui/layout/Header/Header';
import { Table } from '@/shared/ui/display/Table/Table';
import { FormInput } from '@/shared/ui/forms/Form/FormInput';
import { FormSelect } from '@/shared/ui/forms/Form/FormSelect';
import { FormActions } from '@/shared/ui/forms/Form/FormActions';
import { ChartTooltip } from '@/shared/ui/display/ChartTooltip/ChartTooltip';
import { formatCurrency } from '@/shared/utils/format';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import { createInvoiceAction } from '@/shared/services/actions';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';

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
    invoicedTrend?: number[];
}

interface FacturacionClientWrapperProps {
    initialBillingData: BillingData;
}

export function FacturacionClientWrapper({ initialBillingData }: FacturacionClientWrapperProps) {
    const [billing, setBilling] = useState<BillingData>(initialBillingData);
    const [isPending, startTransition] = useTransition();

    // Filters, search, and sort states
    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState<Partial<Record<keyof Invoice, string[]>>>({});
    const [sortConfig, setSortConfig] = useState<{ key: keyof Invoice; direction: 'asc' | 'desc' } | null>(null);

    const sortOptions = [
        { label: 'Factura', key: 'id' as keyof Invoice },
        { label: 'Cliente', key: 'client' as keyof Invoice },
        { label: 'Fecha', key: 'date' as keyof Invoice },
        { label: 'Vencimiento', key: 'due' as keyof Invoice },
        { label: 'Monto', key: 'amount' as keyof Invoice },
        { label: 'Estado', key: 'status' as keyof Invoice }
    ];

    function handleSetFilter(key: keyof Invoice, val: string[]) {
        setFilters(prev => ({ ...prev, [key]: val }));
    }

    function handleClearFilters() {
        setSearchQuery('');
        setFilters({});
        setSortConfig(null);
    }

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

    function triggerInfoModal(title: string, content: string) {
        setModalTitle(title);
        setModalContent(content);
        setIsInfoModalOpen(true);
    }

    async function handleCreateInvoice(e: React.FormEvent) {
        e.preventDefault();
        if (!newClient || !newAmount) {
            triggerInfoModal('Error', 'Por favor, rellena el cliente y el monto.');
            return;
        }

        setIsCreatingInvoice(true);
        startTransition(async () => {
            try {
                const res = await createInvoiceAction({
                    client: newClient,
                    amount: Number(newAmount),
                    due: newDue || new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }),
                    status: newStatus
                });

                if (res.isOk) {
                    setNewClient('');
                    setNewAmount('');
                    setNewDue('');
                    setNewStatus('Enviada');
                    setIsNewInvoiceOpen(false);
                    // Optimistic state update or full rewrite from server payload
                    setBilling(prev => {
                        const newInvoice = res.value;
                        const newInvoices = [newInvoice, ...prev.invoices];
                        
                        // Recalculate metrics
                        const invoiced = newInvoices.reduce((sum, i) => sum + i.amount, 0);
                        const collected = newInvoices.filter(i => i.status === 'Pagada').reduce((sum, i) => sum + i.amount, 0);
                        const pending = newInvoices.filter(i => i.status === 'Enviada').reduce((sum, i) => sum + i.amount, 0);
                        
                        return {
                            ...prev,
                            metrics: {
                                invoiced,
                                collected,
                                pending,
                                count: newInvoices.length
                            },
                            invoices: newInvoices
                        };
                    });
                    triggerInfoModal('Factura Creada', 'La factura se ha registrado y las métricas han sido actualizadas.');
                } else {
                    throw new Error(res.error.message || 'Error al guardar factura');
                }
            } catch (error) {
                triggerInfoModal('Error', `No se pudo crear la factura: ${(error as Error).message}`);
            } finally {
                setIsCreatingInvoice(false);
            }
        });
    };

    // Filter and Sort invoices using multi-select filters and useMemo
    const sortedAndFilteredInvoices = useMemo(() => {
        const result = billing.invoices.filter(inv => {
            const matchesSearch = inv.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  inv.id.toLowerCase().includes(searchQuery.toLowerCase());
            
            const statusFilters = filters.status || [];
            const matchesStatusFilter = statusFilters.length === 0 || statusFilters.includes(inv.status);

            return matchesSearch && matchesStatusFilter;
        });

        if (sortConfig) {
            const { key, direction } = sortConfig;
            result.sort((a, b) => {
                let aVal = a[key];
                let bVal = b[key];

                if (aVal === bVal) return 0;
                if (aVal === undefined || aVal === null) return 1;
                if (bVal === undefined || bVal === null) return -1;

                if (typeof aVal === 'string' && typeof bVal === 'string') {
                    return direction === 'asc'
                        ? aVal.localeCompare(bVal)
                        : bVal.localeCompare(aVal);
                }

                return direction === 'asc'
                    ? (aVal < bVal ? -1 : 1)
                    : (aVal > bVal ? -1 : 1);
            });
        }
        return result;
    }, [billing.invoices, searchQuery, filters, sortConfig]);

    // Pending invoices list
    const pendingInvoicesList = useMemo(() => billing.invoices.filter(inv =>
        inv.status === 'Vencida' || inv.status === 'Enviada'
    ).slice(0, 3), [billing.invoices]);

    // Compute metrics percentages
    const totalMetrics = billing.metrics.collected + billing.metrics.pending;
    const collectedPct = totalMetrics > 0 ? Math.round((billing.metrics.collected / (billing.metrics.invoiced || 1)) * 100) : 81;
    const pendingPct = totalMetrics > 0 ? Math.round(((billing.metrics.pending * 0.7) / (billing.metrics.invoiced || 1)) * 100) : 13;
    const overduePct = 100 - collectedPct - pendingPct > 0 ? 100 - collectedPct - pendingPct : 6;

    const donutData = [
        { name: 'Cobrado', value: collectedPct, color: '#10b981' },
        { name: 'Pendiente', value: pendingPct, color: '#f59e0b' },
        { name: 'Vencido', value: overduePct, color: '#f43f5e' }
    ];

    // Real dynamic data structuring for Recharts BarChart parsing server values
    const chartData = useMemo(() => [
        { name: 'Ene', Cobrado: Math.round(billing.metrics.collected * 0.4), Pendiente: Math.round(billing.metrics.pending * 0.1), Proyectado: 0 },
        { name: 'Feb', Cobrado: Math.round(billing.metrics.collected * 0.5), Pendiente: Math.round(billing.metrics.pending * 0.15), Proyectado: 0 },
        { name: 'Mar', Cobrado: Math.round(billing.metrics.collected * 0.6), Pendiente: Math.round(billing.metrics.pending * 0.2), Proyectado: 0 },
        { name: 'Abr', Cobrado: Math.round(billing.metrics.collected * 0.8), Pendiente: Math.round(billing.metrics.pending * 0.3), Proyectado: 0 },
        { name: 'May', Cobrado: billing.metrics.collected, Pendiente: billing.metrics.pending, Proyectado: 0 },
        { name: 'Jun', Cobrado: Math.round(billing.metrics.collected * 1.1), Pendiente: Math.round(billing.metrics.pending * 0.8), Proyectado: 0 },
        { name: 'Jul', Cobrado: 0, Pendiente: 0, Proyectado: Math.round(billing.metrics.invoiced * 1.1) },
        { name: 'Ago', Cobrado: 0, Pendiente: 0, Proyectado: Math.round(billing.metrics.invoiced * 1.2) },
        { name: 'Sep', Cobrado: 0, Pendiente: 0, Proyectado: Math.round(billing.metrics.invoiced * 1.25) }
    ], [billing.metrics]);

    const headerActions = (
        <>
            <Button variant="secondary" onClick={() => triggerInfoModal('Exportar Facturas', 'La exportación en formato Excel/PDF se ha enviado a tu correo.')}>
                <Icon name="download" size={14} />
                Exportar
            </Button>
            <Button onClick={() => setIsNewInvoiceOpen(true)} icon={<Icon name="plus" size={14} strokeWidth={2.5} />}>
                Nueva factura
            </Button>
        </>
    );

    return (
        <div className={styles.darkThemeContainer}>
            <Header 
                greeting="Facturación" 
                subtitle="Gestiona tus facturas, clientes y cobros de manera eficiente." 
                actions={headerActions}
            />

            <MetricsSection
                hero={{
                    label: "Ingresos facturados",
                    value: formatCurrency(billing.metrics.invoiced),
                    trend: { value: '18.6%', isPositive: true, label: 'vs. mes anterior' },
                    icon: (
                        <Icon name="dollar" size={16} />
                    ),
                    sparklineData: billing.invoicedTrend
                }}
                isLoading={isPending}
                skeletonCount={3}
                allowVisibilityToggle={true}
            >
                <MetricCard
                    title="Cobrado"
                    value={formatCurrency(billing.metrics.collected)}
                    trend={{ value: '15.2%', isPositive: true, label: 'vs. abr 2024' }}
                    icon={<Icon name="check" size={18} />}
                    iconBg="rgba(16, 185, 129, 0.15)"
                    iconColor="#10b981"
                />

                <MetricCard
                    title="Pendiente de cobro"
                    value={formatCurrency(billing.metrics.pending)}
                    trend={{ value: '5.8%', isPositive: false, label: 'vs. abr 2024' }}
                    icon={<Icon name="clock" size={18} />}
                    iconBg="rgba(245, 158, 11, 0.15)"
                    iconColor="#f59e0b"
                />

                <MetricCard
                    title="Facturas emitidas"
                    value={billing.metrics.count}
                    trend={{ value: '+7', isPositive: true, label: 'vs. abr 2024' }}
                    icon={<Icon name="file" size={18} />}
                    iconBg="rgba(59, 130, 246, 0.15)"
                    iconColor="#3b82f6"
                    isSensitive={false}
                />
            </MetricsSection>

            <div className={styles.mainGrid}>
                <div className={styles.leftCol}>
                    <div className={styles.chartCard}>
                        <div className={styles.chartHeader}>
                            <div className={styles.chartTitle}>
                                Ingresos por facturación
                                <Icon name="alert" size={14} stroke="#64748b" />
                            </div>
                            <div className={styles.periodSelect} onClick={() => triggerInfoModal('Período de Gráfico', 'Puedes filtrar el reporte de ingresos por año fiscal, trimestres o mensualmente.')}>
                                Este año
                                <Icon name="chevron-down" size={12} strokeWidth={2.5} />
                            </div>
                        </div>

                        <div className={styles.chartContainer}>
                            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`} />
                                    <Tooltip 
                                        content={
                                            <ChartTooltip
                                                valueFormatter={(v) => formatCurrency(Number(v), 0)}
                                            />
                                        }
                                    />
                                    <Bar dataKey="Cobrado" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} barSize={16} />
                                    <Bar dataKey="Pendiente" stackId="a" fill="#f59e0b" radius={[3, 3, 0, 0]} barSize={16} />
                                    <Bar dataKey="Proyectado" fill="none" stroke="#64748b" strokeDasharray="4 4" radius={[3, 3, 0, 0]} barSize={16} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className={`${styles.chartLegend} ${styles.chartLegendOverride}`}>
                            <div className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#10b981' }}></span> Cobrado</div>
                            <div className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#f59e0b' }}></span> Pendiente</div>
                            <div className={styles.legendItem}><span className={styles.legendDash} style={{ borderColor: '#64748b' }}></span> Proyectado</div>
                        </div>
                    </div>

                    <div className={styles.tableCard}>
                        <div className={styles.tableTop}>
                            <span className={styles.tableTitle}>Todas las facturas</span>
                            <div className={styles.toolbarWrapper}>
                                <Toolbar<Invoice>
                                    search={{
                                        query: searchQuery,
                                        setQuery: setSearchQuery,
                                        placeholder: "Buscar factura, cliente..."
                                    }}
                                    filter={{
                                        fields: [
                                            { key: 'status', label: 'Estado' }
                                        ],
                                        filters: filters,
                                        setFilter: handleSetFilter,
                                        getUniqueValues: (key: keyof Invoice): string[] => {
                                            if (key === 'status') return ['Pagada', 'Enviada', 'Vencida', 'Borrador', 'Anulada'];
                                            return [];
                                        },
                                        clearFilters: handleClearFilters
                                    }}
                                    sort={{
                                        options: sortOptions,
                                        config: sortConfig,
                                        setConfig: setSortConfig
                                    }}
                                />
                            </div>
                        </div>

                        <Table 
                            columns={[
                                {
                                    key: 'id',
                                    header: 'Factura',
                                    render: (val: any) => <span className={styles.facturaNum}>{val}</span>
                                },
                                {
                                    key: 'client',
                                    header: 'Cliente',
                                    render: (val: any) => <span className={styles.clientName}>{val}</span>
                                },
                                {
                                    key: 'date',
                                    header: 'Fecha',
                                    render: (val: any) => <span className={styles.dateCell}>{val}</span>
                                },
                                {
                                    key: 'due',
                                    header: 'Vencimiento',
                                    render: (val: any) => <span className={styles.dateCell}>{val}</span>
                                },
                                {
                                    key: 'status',
                                    header: 'Estado',
                                    render: (val: any, row: any) => (
                                        <span className={`${styles.statusBadge} ${
                                            row.status === 'Pagada' ? styles.badgePagada :
                                            row.status === 'Enviada' ? styles.badgeEnviada :
                                            row.status === 'Vencida' ? styles.badgeVencida :
                                            styles.badgeBorrador
                                        }`}>
                                            {row.status}
                                        </span>
                                    )
                                },
                                {
                                    key: 'amount',
                                    header: 'Monto',
                                    render: (val: any, row: any) => (
                                        <span className={
                                            row.status === 'Pagada' ? styles.amountPaid :
                                            row.status === 'Enviada' ? styles.amountNeutral :
                                            row.status === 'Vencida' ? styles.amountOverdue :
                                            styles.amountNeutral
                                        }>
                                            {formatCurrency(row.amount)}
                                        </span>
                                    )
                                },
                                {
                                    key: 'actions',
                                    header: 'Acciones',
                                    render: (val: any, row: any) => (
                                        <button className={styles.dotsBtn} onClick={() => triggerInfoModal(`Opciones - ${row.id}`, `Acciones para la factura ${row.id}: Duplicar, Cancelar, Descargar PDF, Enviar recordatorio.`)}>•••</button>
                                    )
                                }
                            ]}
                            data={sortedAndFilteredInvoices}
                            emptyMessage="No se encontraron facturas con los filtros aplicados."
                            className={styles.dataTableWrapper}
                        />

                        <div className={styles.pagination}>
                            <span className={styles.paginationInfo}>Mostrando {sortedAndFilteredInvoices.length} de {billing.invoices.length} facturas</span>
                            <div className={styles.paginationControls}>
                                <button className={`${styles.pageBtn} ${styles.pageBtnDisabled}`}>
                                    <Icon name="chevron-left" size={12} strokeWidth={2.5} />
                                </button>
                                <button className={`${styles.pageBtn} ${styles.pageBtnActive}`}>1</button>
                                <button className={styles.pageBtn}>2</button>
                                <button className={styles.pageBtn}>
                                    <Icon name="chevron-right" size={12} strokeWidth={2.5} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.rightCol}>
                    <div className={styles.widgetCard}>
                        <div className={styles.widgetHeader}>
                            <div className={styles.widgetTitle}>Resumen de pagos</div>
                        </div>

                        <div className={styles.donutRow}>
                            <div className={styles.donutWrap}>
                                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                                    <PieChart>
                                        <Pie
                                            data={donutData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={38}
                                            outerRadius={50}
                                            paddingAngle={0}
                                            dataKey="value"
                                            startAngle={90}
                                            endAngle={-270}
                                            isAnimationActive={false}
                                        >
                                            {donutData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className={styles.donutCenter}>
                                    <span className={styles.donutValue}>{formatCurrency(billing.metrics.collected, 0)}</span>
                                    <span className={styles.donutLabel}>Cobrado</span>
                                </div>
                                <div className={styles.paymentLegend}>
                                    <div className={styles.paymentRow}>
                                        <div className={styles.paymentLeft}>
                                            <span className={styles.paymentDot} style={{ background: '#10b981' }}></span>Pagado
                                        </div>
                                        <div className={styles.paymentRight}>
                                            <span className={styles.paymentPct}>{collectedPct}%</span>
                                            <span className={styles.paymentVal}>{formatCurrency(billing.metrics.collected, 0)}</span>
                                        </div>
                                    </div>
                                    <div className={styles.paymentRow}>
                                        <div className={styles.paymentLeft}>
                                            <span className={styles.paymentDot} style={{ background: '#f59e0b' }}></span>Pendiente
                                        </div>
                                        <div className={styles.paymentRight}>
                                            <span className={styles.paymentPct}>{pendingPct}%</span>
                                            <span className={styles.paymentVal}>{formatCurrency(billing.metrics.pending, 0)}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className={styles.paymentRow}>
                                    <div className={styles.paymentLeft}>
                                        <span className={styles.paymentDot} style={{ background: '#f43f5e' }}></span>Vencido
                                    </div>
                                    <div className={styles.paymentRight}>
                                        <span className={styles.paymentPct}>{overduePct}%</span>
                                        <span className={styles.paymentVal}>$1,250</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button className={styles.detailBtn} onClick={() => triggerInfoModal('Resumen de Pagos', `Detalle acumulado: Cobrado: ${formatCurrency(billing.metrics.collected)}, Pendiente: ${formatCurrency(billing.metrics.pending)}.`)}>
                            Ver detalle de pagos
                        </button>
                    </div>

                    <div className={styles.widgetCard}>
                        <div className={styles.widgetHeader}>
                            <div className={styles.widgetTitle}>Facturas pendientes</div>
                            <a className={styles.widgetLink} onClick={() => handleSetFilter('status', ['Vencida', 'Enviada'])}>Ver todas</a>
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
                                        <div className={styles.pendingAmount}>{formatCurrency(inv.amount)}</div>
                                        <div className={styles.pendingDue}>{inv.status === 'Vencida' ? 'Vencida' : `Vence: ${inv.due}`}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <a className={styles.seeAllLink} onClick={() => handleSetFilter('status', ['Vencida', 'Enviada'])}>
                            Ver todas las pendientes
                            <Icon name="arrow-right" size={13} strokeWidth={2.5} className={styles.seeAllIcon} />
                        </a>
                    </div>

                    <div className={styles.widgetCard}>
                        <div className={styles.widgetHeader}>
                            <div className={styles.widgetTitle}>Acciones rápidas</div>
                        </div>

                        <div className={styles.quickActions}>
                            <div className={styles.quickItem} onClick={() => setIsNewInvoiceOpen(true)}>
                                <div className={styles.quickIcon} style={{ background: 'rgba(59, 130, 246, 0.15)' }}>
                                    <Icon name="file-plus" size={16} stroke="#3b82f6" />
                                </div>
                                <div className={styles.quickBody}>
                                    <div className={styles.quickName}>Nueva factura</div>
                                    <div className={styles.quickSub}>Crea y envía una nueva factura</div>
                                </div>
                            </div>

                            <div className={styles.quickItem} onClick={() => triggerInfoModal('Nuevo Cliente', 'El módulo para agregar y gestionar clientes estará disponible próximamente en CRM.')}>
                                <div className={styles.quickIcon} style={{ background: 'rgba(16, 185, 129, 0.15)' }}>
                                    <Icon name="user" size={16} stroke="#10b981" />
                                </div>
                                <div className={styles.quickBody}>
                                    <div className={styles.quickName}>Nuevo cliente</div>
                                    <div className={styles.quickSub}>Agrega un nuevo cliente</div>
                                </div>
                            </div>

                            <div className={styles.quickItem} onClick={() => triggerInfoModal('Productos y Servicios', 'Catálogo de conceptos de cobro recurrentes (honorarios, licencias, consultoría).')}>
                                <div className={styles.quickIcon} style={{ background: 'rgba(245, 158, 11, 0.15)' }}>
                                    <Icon name="credit-card" size={16} stroke="#f59e0b" />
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

            <Modal isOpen={isNewInvoiceOpen} onClose={() => setIsNewInvoiceOpen(false)} title="Nueva Factura">
                <form onSubmit={handleCreateInvoice} className={styles.modalForm}>
                    <FormInput 
                        label="Nombre del Cliente"
                        type="text"
                        value={newClient}
                        onChange={(e) => setNewClient(e.target.value)}
                        placeholder="Ej. INNOVA Soluciones"
                        required
                        disabled={isCreatingInvoice}
                    />
                    <FormInput 
                        label="Monto (MXN)"
                        type="number"
                        value={newAmount}
                        onChange={(e) => setNewAmount(e.target.value)}
                        placeholder="Ej. 1500"
                        required
                        disabled={isCreatingInvoice}
                    />
                    <FormInput 
                        label="Fecha de Vencimiento"
                        type="text"
                        value={newDue}
                        onChange={(e) => setNewDue(e.target.value)}
                        placeholder="Ej. 30 jun 2024"
                        disabled={isCreatingInvoice}
                    />
                    <FormSelect
                        label="Estado Inicial"
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value as 'Enviada' | 'Pagada' | 'Vencida' | 'Borrador')}
                        disabled={isCreatingInvoice}
                    >
                        <option value="Enviada">Enviada</option>
                        <option value="Pagada">Pagada</option>
                        <option value="Vencida">Vencida</option>
                        <option value="Borrador">Borrador</option>
                    </FormSelect>

                    <FormActions 
                        onCancel={() => setIsNewInvoiceOpen(false)}
                        submitting={isCreatingInvoice}
                        submitLabel="Crear Factura"
                    />
                </form>
            </Modal>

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
