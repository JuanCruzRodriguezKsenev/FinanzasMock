"use client";

import React, { useState, useEffect } from 'react';
import styles from '@/features/investments/styles/Investments.module.css';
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

export default function InversionesPage() {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [investments, setInvestments] = useState<InvestmentsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTypeTab, setActiveTypeTab] = useState('Todas');
  const [periodTab, setPeriodTab] = useState('6M');

  useEffect(() => {
    async function fetchData() {
      try {
        const [metricsRes, investmentsRes] = await Promise.all([
          fetch('/api/metrics'),
          fetch('/api/investments')
        ]);
        const metricsJson = await metricsRes.json();
        const investmentsJson = await investmentsRes.json();
        setMetrics(metricsJson);
        setInvestments(investmentsJson);
      } catch (error) {
        console.error('Error fetching investments data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', color: 'var(--text-muted)' }}>
        Cargando inversiones...
      </div>
    );
  }

  const invMetrics = metrics?.investments;

  const typeTabs = ['Todas', 'Acciones', 'ETF', 'Bonos', 'Fondos mutuos', 'Efectivo'];

  const filteredItems = investments?.items.filter(item => {
    if (activeTypeTab === 'Todas') return true;
    if (activeTypeTab === 'Acciones') return item.type === 'Acción';
    if (activeTypeTab === 'ETF') return item.type === 'ETF';
    if (activeTypeTab === 'Bonos') return item.type === 'Bono';
    if (activeTypeTab === 'Fondos mutuos') return item.type === 'Fondo mutuo';
    if (activeTypeTab === 'Efectivo') return item.type === 'Efectivo';
    return true;
  }) || [];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(val);
  };

  const getBadgeClass = (key: string) => {
    switch (key) {
      case 'accion': return styles.badgeAccion;
      case 'etf': return styles.badgeEtf;
      case 'bono': return styles.badgeBono;
      case 'fondo': return styles.badgeFondo;
      default: return styles.badgeEfectivo;
    }
  };

  return (
    <div>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.headerTitle}>Inversiones</h1>
          <p className={styles.headerSubtitle}>Administra y monitorea todas tus inversiones en un solo lugar.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={`${styles.btn} ${styles.btnSecondary}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="17 1 21 5 17 9" />
              <path d="M3 11V9a4 4 0 0 1 4-4h14" />
              <polyline points="7 23 3 19 7 15" />
              <path d="M21 13v2a4 4 0 0 1-4 4H3" />
            </svg>
            Transferir fondos
          </button>
          <button className={`${styles.btn} ${styles.btnSecondary}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M8 21h8M12 17v4" />
            </svg>
            Todos los portafolios
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          <button className={`${styles.btn} ${styles.btnPrimary}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" x2="12" y1="5" y2="19" />
              <line x1="5" x2="19" y1="12" y2="12" />
            </svg>
            Nueva inversión
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      {invMetrics && (
        <div className={styles.metricsGrid}>
          {/* Valor total */}
          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>
              Valor total del portafolio
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={styles.metricValue}>{formatCurrency(invMetrics.valorTotal.value)}</div>
            <div className={styles.metricTrend}>
              ↑ {invMetrics.valorTotal.trend}% <span>vs. abr 2024</span>
            </div>
            {/* Sparkline in background */}
            <div className={styles.metricSparkline}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={investments?.evolution || []} margin={{ top: 25, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sg1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={1.5} fillOpacity={1} fill="url(#sg1)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Ganancia / Pérdida */}
          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>
              Ganancia / Pérdida
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={`${styles.metricValue} ${styles.metricValueSuccess}`}>+{formatCurrency(invMetrics.gananciaPerdida.value)}</div>
            <div className={styles.metricTrend}>
              ↑ {invMetrics.gananciaPerdida.trend}% <span>vs. abr 2024</span>
            </div>
            {/* Sparkline in background */}
            <div className={styles.metricSparkline}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={investments?.evolution || []} margin={{ top: 25, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sg2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={1.5} fillOpacity={1} fill="url(#sg2)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Rendimiento YTD */}
          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>
              Rendimiento anual (YTD)
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={`${styles.metricValue} ${styles.metricValueSuccess}`}>↑ {invMetrics.rendimientoAnual.value}%</div>
            <div className={styles.metricTrend}>
              +{formatCurrency(invMetrics.rendimientoAnual.trendAmount)}
            </div>
            <div className={styles.metricIcon} style={{ background: '#ecfdf5' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                <rect width="20" height="14" x="2" y="5" rx="2" />
                <line x1="2" x2="22" y1="10" y2="10" />
              </svg>
            </div>
          </div>

          {/* Ingresos por Dividendos */}
          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>
              Ingresos por dividendos
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={styles.metricValue}>{formatCurrency(invMetrics.ingresosDividendos.value)}</div>
            <div className={styles.metricSub}>{invMetrics.ingresosDividendos.period}</div>
            <div className={styles.metricIcon} style={{ background: '#eff6ff' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
          </div>

          {/* Asignación Activos */}
          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>
              Asignación de activos
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={styles.metricValue}>{invMetrics.asignacionActivos.value}</div>
            <div className={styles.metricSub}>{invMetrics.asignacionActivos.subtext}</div>
            <div className={styles.metricIcon} style={{ background: '#f5f3ff' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2">
                <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                <path d="M22 12A10 10 0 0 0 12 2v10z" />
              </svg>
            </div>
          </div>
        </div>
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div className={styles.periodTabs}>
                    {['1D', '1S', '1M', '6M', 'YTD', '1A', 'Todo'].map((p) => (
                      <span
                        key={p}
                        className={`${styles.periodTab} ${periodTab === p ? styles.periodTabActive : ''}`}
                        onClick={() => setPeriodTab(p)}
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                  <div className={styles.currencySelect}>
                    En pesos (MXN)
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className={styles.chartArea}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={investments.evolution} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0a52f5" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#0a52f5" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                    <Tooltip
                      formatter={(v) => [formatCurrency(Number(v || 0)), "Valor"]}
                      contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}
                    />
                    <Area type="monotone" dataKey="value" stroke="#0a52f5" strokeWidth={2.5} fillOpacity={1} fill="url(#areaGrad)" />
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

              <div className={styles.typeTabs}>
                {typeTabs.map(tab => (
                  <div
                    key={tab}
                    className={`${styles.typeTab} ${activeTypeTab === tab ? styles.typeTabActive : ''}`}
                    onClick={() => setActiveTypeTab(tab)}
                  >
                    {tab}
                  </div>
                ))}
              </div>

              <div className={styles.tableResponsive}>
                <table className={styles.dataTable}>
                  <thead>
                    <tr>
                      <th>Instrumento</th>
                      <th>Tipo</th>
                      <th>Cantidad</th>
                      <th>Valor actual</th>
                      <th>Costo promedio</th>
                      <th>Ganancia / Pérdida</th>
                      <th>Rendimiento</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item, index) => (
                      <tr key={index}>
                        <td>
                          <div className={styles.instrumentCell}>
                            <div className={styles.instrumentLogo} style={{ background: item.logoBg }}>
                              {item.ticker === 'AAPL' ? (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                                  <path d="M18.71 19.5C17.88 20.74 17 21.95 15.66 21.97C14.32 22 13.89 21.18 12.37 21.18C10.84 21.18 10.37 21.95 9.1 22C7.78 22.05 6.8 20.68 5.96 19.47C4.25 17 2.94 12.45 4.7 9.39C5.57 7.87 7.13 6.91 8.82 6.88C10.1 6.86 11.32 7.75 12.11 7.75C12.89 7.75 14.37 6.68 15.92 6.84C16.57 6.87 18.39 7.1 19.56 8.82C19.47 8.88 17.39 10.1 17.41 12.63C17.44 15.65 20.06 16.66 20.09 16.67C20.06 16.74 19.67 18.11 18.71 19.5ZM13 3.5C13.73 2.67 14.94 2.04 15.94 2C16.07 3.17 15.6 4.35 14.9 5.19C14.21 6.04 13.07 6.7 11.95 6.61C11.8 5.46 12.36 4.26 13 3.5Z" />
                                </svg>
                              ) : item.ticker === 'VOO' ? (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                  <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                                  <polyline points="16 7 22 7 22 13" />
                                </svg>
                              ) : item.ticker === 'US10Y' ? (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                                  <line x1="16" x2="8" y1="13" y2="13" />
                                  <line x1="16" x2="8" y1="17" y2="17" />
                                </svg>
                              ) : item.ticker === 'VTIAX' ? (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                  <circle cx="12" cy="12" r="10" />
                                  <line x1="2" x2="22" y1="12" y2="12" />
                                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                </svg>
                              ) : (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                                </svg>
                              )}
                            </div>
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
                            <span style={{ color: 'var(--color-danger)', fontWeight: 700 }}>{formatCurrency(item.gain)}</span>
                          )}
                        </td>
                        <td>
                          {item.performance !== null ? (
                            <span className={styles.rendPositive}>↑ {item.performance}%</span>
                          ) : (
                            <span className={styles.neutral}>—</span>
                          )}
                        </td>
                        <td><button className={styles.dotsBtn}>•••</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className={styles.tableFooter}>
                Mostrando {filteredItems.length} de {investments.items.length} inversiones
              </div>
            </div>

            {/* Tip Banner */}
            <div className={styles.tipBanner}>
              <div className={styles.tipLeft}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
                <span>Consejo: Diversificar tus inversiones puede ayudarte a reducir riesgos.</span>
              </div>
              <a className={styles.tipLink}>
                Ver recomendaciones personalizadas
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="5" x2="19" y1="12" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </a>
            </div>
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
                  <ResponsiveContainer width="100%" height="100%">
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
                        formatter={(v) => formatCurrency(Number(v || 0))}
                        contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className={styles.donutCenter}>
                    <span className={styles.donutTotal}>$68,530</span>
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
                      <ResponsiveContainer width="100%" height="100%">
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
    </div>
  );
}
