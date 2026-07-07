"use client";

import React, { useState, useTransition, useMemo } from 'react';
import styles from './Investments.module.css';
import { Card } from '@/shared/ui/display/Card/Card';
import { Modal } from '@/shared/ui/Modal/Modal';
import { Table } from '@/shared/ui/display/Table/Table';
import { Toolbar } from '@/shared/ui/display/toolbar/Toolbar';
import { PeriodSelector } from '@/shared/ui/controls/PeriodSelector/PeriodSelector';
import { FormInput } from '@/shared/ui/forms/Form/FormInput';
import { FormSelect } from '@/shared/ui/forms/Form/FormSelect';
import { FormError } from '@/shared/ui/forms/Form/FormError';
import { FormActions } from '@/shared/ui/forms/Form/FormActions';
import { InstrumentLogo } from './InstrumentLogo';
import { Header } from '@/shared/ui/layout/Header/Header';
import { Button } from '@/shared/ui/forms/Button/Button';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { MetricsSection } from '@/shared/ui/layout/MetricsSection/MetricsSection';
import { TipBanner } from '@/shared/ui/feedback/TipBanner/TipBanner';
import { ChartTooltip } from '@/shared/ui/display/ChartTooltip/ChartTooltip';
import { formatCurrency } from '@/shared/utils/format';
import { Sparkline } from '@/shared/ui/display/Sparkline/Sparkline';
import { createInvestmentAssetAction } from '@/shared/services/actions';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

interface MetricItem {
  value: number;
  trend: number;
}

interface MetricsData {
  investments: {
    valorTotal: MetricItem;
    gananciaPerdida: MetricItem;
    rendimientoAnual: { value: number; trendAmount: number };
    ingresosDividendos: { value: number; period: string };
    asignacionActivos: { value: number; subtext: string };
  };
}

interface EvolutionData {
  date: string;
  value: number;
}

interface InvestmentItem {
  name: string;
  ticker: string;
  type: string;
  typeKey: string;
  quantity: number | null;
  currentValue: number;
  currentPrice: number | null;
  averageCost: number;
  averagePrice: number | null;
  gain: number;
  performance: number | null;
  logoBg: string;
}

interface AllocationData {
  name: string;
  percentage: number;
  value: number;
  color: string;
}

interface PortfolioData {
  name: string;
  value: number;
  performance: number;
  sparkData: number[];
}

interface EventData {
  name: string;
  asset: string;
  date: string;
  amount: number;
  type: 'plus' | 'neut';
}

interface InvestmentsData {
  evolution: EvolutionData[];
  items: InvestmentItem[];
  allocation: AllocationData[];
  portfolios: PortfolioData[];
  events: EventData[];
}

interface InversionesClientWrapperProps {
  initialMetrics: MetricsData | null;
  initialInvestments: InvestmentsData | null;
  lang: string;
}

export function InversionesClientWrapper({ initialMetrics, initialInvestments, lang }: InversionesClientWrapperProps) {
  const [metrics] = useState<MetricsData | null>(initialMetrics);
  const [investments, setInvestments] = useState<InvestmentsData | null>(initialInvestments);
  const [periodTab, setPeriodTab] = useState('6M');
  const [isPending, startTransition] = useTransition();

  // Search, filter, and sort states
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<Partial<Record<keyof InvestmentItem, string[]>>>({});
  const [sortConfig, setSortConfig] = useState<{ key: keyof InvestmentItem; direction: 'asc' | 'desc' } | null>(null);

  const sortOptions = [
    { label: 'Instrumento', key: 'name' as keyof InvestmentItem },
    { label: 'Valor actual', key: 'currentValue' as keyof InvestmentItem },
    { label: 'Ganancia / Pérdida', key: 'gain' as keyof InvestmentItem },
    { label: 'Rendimiento', key: 'performance' as keyof InvestmentItem }
  ];

  function handleSetFilter(key: keyof InvestmentItem, val: string[]) {
      setFilters(prev => ({ ...prev, [key]: val }));
  }

  function handleClearFilters() {
      setSearchTerm('');
      setFilters({});
      setSortConfig(null);
  }

  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formValue, setFormValue] = useState('');
  const [formType, setFormType] = useState('Acción');
  const [formRendimiento, setFormRendimiento] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  function handleOpenModal() {
    setFormName('');
    setFormValue('');
    setFormType('Acción');
    setFormRendimiento('');
    setFormError('');
    setIsModalOpen(true);
  }

  async function handleAddInvestment(e: React.FormEvent) {
    e.preventDefault();
    if (!formName || !formValue || !formType) {
      setFormError('Por favor complete todos los campos obligatorios.');
      return;
    }
    
    setIsSaving(true);
    setFormError('');

    startTransition(async () => {
      const res = await createInvestmentAssetAction({
        name: formName,
        value: formValue,
        type: formType,
        rendimiento: formRendimiento || null,
      });

      if (res.isOk) {
        setIsModalOpen(false);
        setIsSaving(false);
        // Append the new asset to local state items
        const newItem = res.value;
        setInvestments(prev => {
          if (!prev) return null;
          
          // Re-calculate allocation percentages based on the updated values
          const updatedItems = [newItem, ...prev.items];
          const totalVal = updatedItems.reduce((sum, i) => sum + i.currentValue, 0);
          
          // Group by type for allocation
          const grouped: Record<string, { value: number; color: string }> = {};
          updatedItems.forEach(item => {
            const type = item.type;
            let color = '#94a3b8';
            if (type === 'Acción') color = '#1a1a1a';
            else if (type === 'ETF') color = '#cc0000';
            else if (type === 'Bono') color = '#3b82f6';
            else if (type === 'Fondo mutuo') color = '#10b981';

            if (!grouped[type]) {
              grouped[type] = { value: 0, color };
            }
            grouped[type].value += item.currentValue;
          });

          const allocation: AllocationData[] = Object.entries(grouped).map(([name, data]) => ({
            name,
            value: data.value,
            percentage: totalVal > 0 ? Math.round((data.value / totalVal) * 100) : 0,
            color: data.color
          }));

          return {
            ...prev,
            items: updatedItems,
            allocation
          };
        });
      } else {
        setFormError(res.error.message || 'Ocurrió un error al guardar.');
        setIsSaving(false);
      }
    });
  };

  const sortedAndFilteredItems = useMemo(() => {
    if (!investments?.items) return [];

    const result = investments.items.filter(item => {
      // Search match
      const matchesSearch = searchTerm === '' || 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        item.ticker.toLowerCase().includes(searchTerm.toLowerCase());

      // Toolbar type filters
      const typeFilters = filters.type || [];
      const matchesTypeFilter = typeFilters.length === 0 || typeFilters.includes(item.type);

      return matchesSearch && matchesTypeFilter;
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
          ? (Number(aVal) < Number(bVal) ? -1 : 1)
          : (Number(aVal) > Number(bVal) ? -1 : 1);
      });
    }
    return result;
  }, [investments?.items, searchTerm, filters, sortConfig]);

  const invMetrics = metrics?.investments;

  function getBadgeClass(key: string) {
    switch (key) {
      case 'accion': return styles.badgeAccion;
      case 'etf': return styles.badgeEtf;
      case 'bono': return styles.badgeBono;
      case 'fondo': return styles.badgeFondo;
      default: return styles.badgeEfectivo;
    }
  }

  const typeOptions = [
    { value: 'Acción', label: 'Acción' },
    { value: 'ETF', label: 'ETF' },
    { value: 'Bono', label: 'Bono' },
    { value: 'Fondo mutuo', label: 'Fondo mutuo' },
    { value: 'Efectivo', label: 'Efectivo' },
  ];

  // Dynamic metrics recalculated on the fly to support immediate updates
  const totalPortfolioValue = investments
    ? investments.items.reduce((sum, item) => sum + item.currentValue, 0)
    : (invMetrics?.valorTotal.value || 0);

  const totalGain = investments
    ? investments.items.reduce((sum, item) => sum + item.gain, 0)
    : (invMetrics?.gananciaPerdida.value || 0);

  return (
    <div>
      {/* Header */}
      <Header 
        greeting="Inversiones"
        subtitle="Administra y monitorea todas tus inversiones en un solo lugar."
        actions={
          <>
            <Button variant="secondary" className={styles.headerBtn}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="17 1 21 5 17 9" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <polyline points="7 23 3 19 7 15" />
                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
              </svg>
              Transferir fondos
            </Button>
            <Button variant="secondary" className={styles.headerBtn}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M8 21h8M12 17v4" />
              </svg>
              Todos los portafolios
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </Button>
            <Button variant="primary" onClick={handleOpenModal} className={styles.headerBtn}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" x2="12" y1="5" y2="19" />
                <line x1="5" x2="19" y1="12" y2="12" />
              </svg>
              Nueva inversión
            </Button>
          </>
        }
      />

      {/* Metrics Grid */}
      {invMetrics && (
        <MetricsSection
          hero={{
            label: "Valor total del portafolio",
            value: formatCurrency(totalPortfolioValue),
            trend: {
              value: `${Math.abs(Number(invMetrics.valorTotal.trend)).toFixed(1)}%`,
              isPositive: Number(invMetrics.valorTotal.trend) >= 0,
              label: "vs. mes anterior"
            },
            sparklineData: investments?.evolution?.map(e => e.value) ?? []
          }}
          isLoading={false}
          skeletonCount={4}
          allowVisibilityToggle={true}
        >
          {/* Ganancia / Pérdida */}
          <MetricCard
            title="Ganancia / Pérdida"
            value={`+${formatCurrency(totalGain)}`}
            trend={{
              value: `${Math.abs(Number(invMetrics.gananciaPerdida.trend)).toFixed(1)}%`,
              isPositive: Number(invMetrics.gananciaPerdida.trend) >= 0,
              label: 'vs. mes anterior'
            }}
            icon={
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            }
            sparkline={
              <Sparkline data={investments?.evolution?.map(e => e.value) ?? []} color="var(--color-success)" lang={lang} />
            }
          />

          {/* Rendimiento YTD */}
          <MetricCard
            title="Rendimiento anual (YTD)"
            value={`↑ ${invMetrics.rendimientoAnual.value}%`}
            count={`+${formatCurrency(invMetrics.rendimientoAnual.trendAmount)}`}
            iconBg="var(--color-success-light)"
            iconColor="var(--color-success)"
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect width="20" height="14" x="2" y="5" rx="2" />
                <line x1="2" x2="22" y1="10" y2="10" />
              </svg>
            }
          />

          {/* Ingresos por Dividendos */}
          <MetricCard
            title="Ingresos por dividendos"
            value={formatCurrency(invMetrics.ingresosDividendos.value)}
            count={invMetrics.ingresosDividendos.period}
            iconBg="var(--color-primary-light)"
            iconColor="var(--color-primary)"
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            }
          />

          {/* Asignación Activos */}
          <MetricCard
            title="Asignación de activos"
            value={invMetrics.asignacionActivos.value}
            count={invMetrics.asignacionActivos.subtext}
            iconBg="var(--color-purple-light)"
            iconColor="var(--color-purple)"
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                <path d="M22 12A10 10 0 0 0 12 2v10z" />
              </svg>
            }
            isSensitive={false}
          />
        </MetricsSection>
      )}

      {/* Main Grid */}
      <div className={styles.mainGrid}>
        {/* Left Column */}
        {investments && (
          <div className={styles.leftCol}>
            {/* Evolution chart */}
            <div className={styles.chartCard}>
              <div className={styles.chartHeader}>
                <span className={styles.chartTitle}>Evolución del portafolio</span>
                <div className={styles.chartHeaderActions}>
                  <PeriodSelector
                    selectedPeriod={periodTab}
                    onChange={setPeriodTab}
                  />
                  <div className={styles.currencySelect}>
                    En pesos (MXN)
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className={styles.chartArea}>
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                  <AreaChart data={investments.evolution} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.15} />
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey="date" stroke="var(--text-light)" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--text-light)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                    <Tooltip
                      content={
                        <ChartTooltip
                          valueFormatter={(v) => formatCurrency(Number(v || 0))}
                        />
                      }
                    />
                    <Area type="monotone" dataKey="value" stroke="var(--color-primary)" strokeWidth={2.5} fillOpacity={1} fill="url(#areaGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Table Card */}
            <div className={styles.tableCard}>
              <div className={styles.tableHeader}>
                <span className={styles.tableTitle}>Mis inversiones</span>
                <div className={styles.tableActions}>
                  <button className={styles.actionBtn}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="14" width="3" height="6" rx="1" />
                      <rect x="9" y="9" width="3" height="11" rx="1" />
                      <rect x="15" y="4" width="3" height="16" rx="1" />
                    </svg>
                    Ver análisis
                  </button>
                  <button className={styles.actionBtn}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" x2="12" y1="15" y2="3" />
                    </svg>
                    Exportar
                  </button>
                </div>
              </div>

              <div className={styles.toolbarWrapper}>
                <Toolbar<InvestmentItem>
                  search={{
                    query: searchTerm,
                    setQuery: setSearchTerm,
                    placeholder: "Buscar inversión, ticker..."
                  }}
                  filter={{
                    fields: [
                      { key: 'type', label: 'Tipo' }
                    ],
                    filters: filters,
                    setFilter: handleSetFilter,
                    getUniqueValues: (key: keyof InvestmentItem): string[] => {
                      if (key === 'type') return ['Acción', 'ETF', 'Bono', 'Fondo mutuo', 'Efectivo'];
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

              <Table
                headers={['Instrumento', 'Tipo', 'Cantidad', 'Valor actual', 'Costo promedio', 'Ganancia / Pérdida', 'Rendimiento', '']}
                data={sortedAndFilteredItems}
                className={styles.tableResponsive}
                footer={
                  <div className={styles.tableFooter}>
                    Mostrando {sortedAndFilteredItems.length} de {investments.items.length} inversiones
                  </div>
                }
                renderRow={(item, index) => (
                  <tr key={index}>
                    <td>
                      <div className={styles.instrumentCell}>
                        <InstrumentLogo ticker={item.ticker} logoBg={item.logoBg} />
                        <div>
                          <div className={styles.instrumentName}>{item.name}</div>
                          <div className={styles.instrumentTicker}>{item.ticker}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`${styles.typeBadge} ${getBadgeClass(item.typeKey)}`}>{item.type}</span></td>
                    <td className={styles.neutral}>{item.quantity !== null ? item.quantity : '—'}</td>
                    <td>
                      <div className={styles.valueMain}>{formatCurrency(item.currentValue)}</div>
                      {item.currentPrice !== null && (
                        <div className={styles.valueSub}>{formatCurrency(item.currentPrice)} c/u</div>
                      )}
                    </td>
                    <td>
                      <div className={styles.valueMain}>{formatCurrency(item.averageCost)}</div>
                      {item.averagePrice !== null && (
                        <div className={styles.valueSub}>{formatCurrency(item.averagePrice)} c/u</div>
                      )}
                    </td>
                    <td>
                      {item.gain > 0 ? (
                        <span className={styles.gainPositive}>+{formatCurrency(item.gain)}</span>
                      ) : item.gain === 0 ? (
                        <span className={styles.neutral}>$0.00</span>
                      ) : (
                        <span className={styles.gainNegative}>{formatCurrency(item.gain)}</span>
                      )}
                    </td>
                    <td>
                      {item.performance !== null ? (
                        <span className={styles.rendPositive}>↑ {item.performance}%</span>
                      ) : (
                        <span className={styles.neutral}>—</span>
                      )}
                    </td>
                    <td><button className={styles.dotsBtn} type="button">•••</button></td>
                  </tr>
                )}
              />
            </div>

            {/* Tip Banner */}
            <TipBanner 
              text="Consejo: Diversificar tus inversiones puede ayudarte a reducir riesgos."
              variant="warning"
              linkText="Ver recomendaciones personalizadas"
              onLinkClick={() => alert('Recomendaciones próximamente')}
            />
          </div>
        )}

        {/* Right Column */}
        {investments && (
          <div className={styles.rightCol}>
            {/* Asset Allocation Donut */}
            <div className={styles.widgetCard}>
              <div className={styles.widgetHeader}>
                <span className={styles.widgetTitle}>Asignación de activos</span>
              </div>

              <div className={styles.donutRow}>
                <div className={styles.donutWrap}>
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                    <PieChart>
                      <Pie
                        data={investments.allocation}
                        cx="50%"
                        cy="50%"
                        innerRadius={36}
                        outerRadius={48}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {investments.allocation.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        content={
                          <ChartTooltip
                            valueFormatter={(v) => formatCurrency(Number(v || 0))}
                          />
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className={styles.donutCenter}>
                    <span className={styles.donutTotal}>${Math.round(totalPortfolioValue).toLocaleString()}</span>
                    <span className={styles.donutLabel}>Total</span>
                  </div>
                </div>

                <div className={styles.assetLegend}>
                  {investments.allocation.map((item, index) => (
                    <div key={index} className={styles.assetRow}>
                      <div className={styles.assetLeft}>
                        <span className={styles.assetDot} style={{ background: item.color }}></span>
                        {item.name}
                      </div>
                      <div className={styles.assetRight}>
                        <span className={styles.assetPct}>{item.percentage}%</span>
                        <span className={styles.assetVal}>{formatCurrency(item.value)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <a className={styles.widgetLink}>
                Ver detalle de asignación
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="5" x2="19" y1="12" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </a>
            </div>

            {/* Portfolios Performance list */}
            <div className={styles.widgetCard}>
              <div className={styles.widgetHeader}>
                <span className={styles.widgetTitle}>Rendimiento por portafolio</span>
              </div>

              <div className={styles.portfolioList}>
                {investments.portfolios.map((port, index) => (
                  <div key={index} className={styles.portfolioItem}>
                    <div className={styles.portfolioName}>{port.name}</div>
                    <span className={styles.portfolioValue}>{formatCurrency(port.value)}</span>
                    <span className={styles.portfolioRend}>↑ {port.performance}%</span>
                    <div className={styles.miniSpark}>
                      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                        <LineChart data={port.sparkData.map(v => ({ val: v }))}>
                          <Line type="monotone" dataKey="val" stroke="var(--color-success)" strokeWidth={1.8} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ))}
              </div>

              <a className={styles.widgetLink}>
                Ver todos los portafolios
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="5" x2="19" y1="12" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </a>
            </div>

            {/* Upcoming Events */}
            <div className={styles.widgetCard}>
              <div className={styles.widgetHeader}>
                <span className={styles.widgetTitle}>Próximos eventos</span>
              </div>

              <div className={styles.eventsList}>
                {investments.events.map((evt, index) => (
                  <div key={index} className={styles.eventItem}>
                    <div className={styles.eventIcon} style={{ background: evt.type === 'plus' ? '#ecfdf5' : '#fffbeb' }}>
                      {evt.type === 'plus' ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                          <rect width="20" height="14" x="2" y="5" rx="2" />
                          <line x1="2" x2="22" y1="10" y2="10" />
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
                          <rect width="18" height="18" x="3" y="4" rx="2" />
                          <line x1="16" x2="16" y1="2" y2="6" />
                          <line x1="8" x2="8" y1="2" y2="6" />
                          <line x1="3" x2="21" y1="10" y2="10" />
                        </svg>
                      )}
                    </div>
                    <div className={styles.eventBody}>
                      <div className={styles.eventName}>{evt.name}</div>
                      <div className={styles.eventSub}>{evt.asset}</div>
                    </div>
                    <div className={styles.eventRight}>
                      <div className={styles.eventDate}>{evt.date}</div>
                      <div className={`${styles.eventAmount} ${evt.type === 'plus' ? styles.eventAmountPlus : styles.eventAmountNeut}`}>
                        {evt.type === 'plus' ? '+' : ''}{formatCurrency(evt.amount)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <a className={styles.widgetLink}>
                Ver todos los eventos
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="5" x2="19" y1="12" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Generic Modal for Adding a New Investment */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Agregar Nueva Inversión">
        <form onSubmit={handleAddInvestment} className={styles.modalForm}>
          <FormError error={formError} />
          <FormInput
            label="Nombre del instrumento (Ej: Tesla, Apple, etc.)"
            placeholder="Ej: Tesla Inc."
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            disabled={isSaving}
            required
          />
          <FormInput
            label="Valor actual / Monto total ($)"
            type="number"
            step="0.01"
            placeholder="Ej: 5000.00"
            value={formValue}
            onChange={(e) => setFormValue(e.target.value)}
            disabled={isSaving}
            required
          />
          <FormSelect
            label="Tipo de activo"
            value={formType}
            onChange={(e) => setFormType(e.target.value)}
            disabled={isSaving}
            required
          >
            <option value="" disabled>Selecciona un tipo</option>
            {typeOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </FormSelect>
          <FormInput
            label="Rendimiento anual estimado (%)"
            type="number"
            step="0.01"
            placeholder="Ej: 8.5"
            value={formRendimiento}
            onChange={(e) => setFormRendimiento(e.target.value)}
            disabled={isSaving}
          />
          
          <FormActions
            onCancel={() => setIsModalOpen(false)}
            submitting={isSaving}
            submitLabel="Guardar Inversión"
          />
        </form>
      </Modal>
    </div>
  );
}
