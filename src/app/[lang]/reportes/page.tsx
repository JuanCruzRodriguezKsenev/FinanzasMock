"use client";

import React, { useState, useEffect } from 'react';
import styles from '@/features/reports/styles/Reports.module.css';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart
} from 'recharts';

interface MetricItem {
  value: number;
  trend: number;
}

interface MetricsData {
  reports: {
    ingresosTotales: MetricItem;
    gastosTotales: MetricItem;
    ahorroNeto: MetricItem;
    tasaAhorro: MetricItem;
    flujoEfectivo: MetricItem;
  };
}

interface MonthlyData {
  month: string;
  ingresos: number;
  gastos: number;
  ahorro: number;
}

interface WaterfallItem {
  name: string;
  value: number;
  displayValue: string;
  type: 'initial' | 'expense' | 'income' | 'final';
}

interface CategoryData {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

interface AccountData {
  name: string;
  bank: string;
  type: string;
  ingresos: number;
  gastos: number;
  neto: number;
  logoBg: string;
}

interface TopGastoData {
  name: string;
  value: number;
  percentage: number;
  color: string;
  icon: string;
  bg: string;
}

interface CashflowData {
  monthly: MonthlyData[];
  waterfall: WaterfallItem[];
  categories: CategoryData[];
  accounts: AccountData[];
  topGastos: TopGastoData[];
}

export default function ReportesPage() {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [cashflow, setCashflow] = useState<CashflowData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Resumen');

  useEffect(() => {
    async function fetchData() {
      try {
        const [metricsRes, cashflowRes] = await Promise.all([
          fetch('/api/metrics'),
          fetch('/api/cashflow')
        ]);
        const metricsJson = await metricsRes.json();
        const cashflowJson = await cashflowRes.json();
        setMetrics(metricsJson);
        setCashflow(cashflowJson);
      } catch (error) {
        console.error('Error fetching reports data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', color: 'var(--text-muted)' }}>
        Cargando reportes...
      </div>
    );
  }

  // Pre-process waterfall data for stacked bar representation
  const processedWaterfall = cashflow?.waterfall ? (() => {
    let current = 0;
    return cashflow.waterfall.map((item) => {
      let spacer = 0;
      const val = Math.abs(item.value);
      if (item.type === 'initial') {
        spacer = 0;
        current = item.value;
      } else if (item.type === 'final') {
        spacer = 0;
        current = item.value;
      } else if (item.type === 'expense') {
        current += item.value; // expense is negative in API
        spacer = current;
      } else if (item.type === 'income') {
        spacer = current;
        current += item.value; // income is positive
      }
      return {
        ...item,
        spacer,
        val
      };
    });
  })() : [];

  const repMetrics = metrics?.reports;

  const tabs = [
    'Resumen',
    'Ingresos',
    'Gastos',
    'Flujo de efectivo',
    'Cuentas',
    'Inversiones',
    'Impuestos'
  ];

  // Colors mapping for charts
  const getWaterfallColor = (type: string) => {
    if (type === 'expense') return 'var(--color-danger)';
    if (type === 'final') return 'var(--color-primary)';
    return 'var(--color-success)';
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(val);
  };

  return (
    <div>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.headerTitle}>Reportes</h1>
          <p className={styles.headerSubtitle}>Analiza tu información financiera y toma mejores decisiones.</p>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.datepicker}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect width="18" height="18" x="3" y="4" rx="2" />
              <line x1="16" x2="16" y1="2" y2="6" />
              <line x1="8" x2="8" y1="2" y2="6" />
              <line x1="3" x2="21" y1="10" y2="10" />
            </svg>
            <span>1 may 2024 – 31 may 2024</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
          <button className={`${styles.btn} ${styles.btnSecondary}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            Filtros
          </button>
          <button className={`${styles.btn} ${styles.btnPrimary}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            Exportar
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.navTabs}>
        {tabs.map((tab) => (
          <div
            key={tab}
            className={`${styles.navTab} ${activeTab === tab ? styles.navTabActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </div>
        ))}
      </div>

      {/* Metrics Grid */}
      {repMetrics && (
        <div className={styles.metricsGrid}>
          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>
              Ingresos totales
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={styles.metricValue}>{formatCurrency(repMetrics.ingresosTotales.value)}</div>
            <div className={`${styles.metricTrend} ${styles.trendUp}`}>
              ↑ {repMetrics.ingresosTotales.trend}% <span>vs. 1 abr – 30 abr 2024</span>
            </div>
            <div className={styles.metricIcon} style={{ background: '#ecfdf5' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
          </div>

          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>
              Gastos totales
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={styles.metricValue}>{formatCurrency(repMetrics.gastosTotales.value)}</div>
            <div className={`${styles.metricTrend} ${styles.trendWarn}`}>
              ↑ {repMetrics.gastosTotales.trend}% <span>vs. 1 abr – 30 abr 2024</span>
            </div>
            <div className={styles.metricIcon} style={{ background: '#fff7ed' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" x2="21" y1="6" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
          </div>

          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>
              Ahorro neto
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={styles.metricValue}>{formatCurrency(repMetrics.ahorroNeto.value)}</div>
            <div className={`${styles.metricTrend} ${styles.trendUp}`}>
              ↑ {repMetrics.ahorroNeto.trend}% <span>vs. 1 abr – 30 abr 2024</span>
            </div>
            <div className={styles.metricIcon} style={{ background: '#f5f3ff' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
          </div>

          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>
              Tasa de ahorro
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={styles.metricValue}>{repMetrics.tasaAhorro.value}%</div>
            <div className={`${styles.metricTrend} ${styles.trendUp}`}>
              ↑ {repMetrics.tasaAhorro.trend} pp <span>vs. 1 abr – 30 abr 2024</span>
            </div>
            <div className={styles.metricIcon} style={{ background: '#eff6ff' }}>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#3b82f6' }}>%</span>
            </div>
          </div>

          <div className={styles.metricCard}>
            <div className={styles.metricLabel}>
              Flujo de efectivo
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={styles.metricValue}>{formatCurrency(repMetrics.flujoEfectivo.value)}</div>
            <div className={`${styles.metricTrend} ${styles.trendUp}`}>
              ↑ {repMetrics.flujoEfectivo.trend}% <span>vs. 1 abr – 30 abr 2024</span>
            </div>
            <div className={styles.metricIcon} style={{ background: '#ecfdf5' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                <rect width="20" height="14" x="2" y="5" rx="2" />
                <line x1="2" x2="22" y1="10" y2="10" />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      {cashflow && (
        <div className={styles.mainGrid}>
          {/* INGRESOS Y GASTOS */}
          <div className={styles.widgetCard}>
            <div className={styles.widgetHeader}>
              <div className={styles.widgetTitle}>
                Ingresos y gastos
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
              </div>
              <div className={styles.periodSelect}>
                Mensual
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            <div className={styles.igLegend}>
              <div className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: '#10b981' }}></span> Ingresos
              </div>
              <div className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: '#f59e0b' }}></span> Gastos
              </div>
              <div className={styles.legendItem}>
                <span className={styles.legendDash}></span> Ahorro neto
              </div>
            </div>

            <div className={styles.igChartArea}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={cashflow.monthly} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className={styles.customTooltip}>
                            <p className={styles.tooltipLabel}>{payload[0].payload.month}</p>
                            <p className={styles.tooltipRow}>
                              <span className={styles.legendDot} style={{ background: '#10b981' }}></span>
                              Ingresos: {formatCurrency(payload[0].value as number)}
                            </p>
                            <p className={styles.tooltipRow}>
                              <span className={styles.legendDot} style={{ background: '#f59e0b' }}></span>
                              Gastos: {formatCurrency(payload[1].value as number)}
                            </p>
                            <p className={styles.tooltipRow}>
                              <span className={styles.legendDot} style={{ background: '#3b82f6' }}></span>
                              Ahorro: {formatCurrency(payload[2].value as number)}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="ingresos" fill="#10b981" radius={[3, 3, 0, 0]} maxBarSize={14} />
                  <Bar dataKey="gastos" fill="#f59e0b" radius={[3, 3, 0, 0]} maxBarSize={14} />
                  <Line dataKey="ahorro" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 4, fill: '#fff', stroke: '#3b82f6', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className={styles.igTipBanner}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
              <span>
                Tu ahorro neto en mayo fue de <strong style={{ color: 'var(--color-primary)' }}>$8,270.00</strong>, un 32.1% más que el mes anterior.
              </span>
            </div>
            <a className={styles.widgetLink}>Ver detalle →</a>
          </div>

          {/* GASTOS POR CATEGORÍA */}
          <div className={styles.widgetCard}>
            <div className={styles.widgetHeader}>
              <div className={styles.widgetTitle}>
                Gastos por categoría
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
              </div>
              <div className={styles.dropdownSelect}>
                Porcentaje
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            <div className={styles.catDonutRow}>
              <div className={styles.catDonutWrap}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={cashflow.categories}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={68}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {cashflow.categories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value || 0))}
                      contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className={styles.catDonutCenter}>
                  <span className={styles.catDonutValue}>$16,380.00</span>
                  <span className={styles.catDonutLabel}>Total</span>
                </div>
              </div>

              <div className={styles.catLegend}>
                {cashflow.categories.map((cat, index) => (
                  <div key={index} className={styles.catRow}>
                    <span className={styles.catDot} style={{ background: cat.color }}></span>
                    <span className={styles.catName}>{cat.name}</span>
                    <span className={styles.catPct}>{cat.percentage}%</span>
                    <span className={styles.catVal}>{formatCurrency(cat.value)}</span>
                  </div>
                ))}
              </div>
            </div>

            <a className={styles.widgetLink}>Ver todas las categorías →</a>
          </div>

          {/* FLUJO DE EFECTIVO (Waterfall) */}
          <div className={styles.widgetCard}>
            <div className={styles.widgetHeader}>
              <div className={styles.widgetTitle}>
                Flujo de efectivo
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
              </div>
              <div className={styles.periodSelect}>
                Mensual
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            <div className={styles.wfChartArea}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={processedWaterfall} margin={{ top: 15, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const item = payload[0].payload;
                        return (
                          <div className={styles.customTooltip}>
                            <p className={styles.tooltipLabel}>{item.name}</p>
                            <p className={styles.tooltipRow} style={{ color: getWaterfallColor(item.type) }}>
                              Monto: {item.displayValue}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  {/* Floating waterfall bars: spacer bar is transparent, val bar is colored */}
                  <Bar dataKey="spacer" stackId="a" fill="transparent" />
                  <Bar dataKey="val" stackId="a" radius={[3, 3, 0, 0]} maxBarSize={30}>
                    {processedWaterfall.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getWaterfallColor(entry.type)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: '9px', color: 'var(--text-light)', marginTop: '0.5rem', fontWeight: 500, textAlign: 'center' }}>
              <span>Saldo<br />inicial</span>
              <span>Gastos</span>
              <span>Ingresos<br />dividendos</span>
              <span>Otros<br />ingresos</span>
              <span>Saldo final</span>
            </div>

            <a className={styles.widgetLink}>Ver flujo de efectivo detallado →</a>
          </div>
        </div>
      )}

      {/* Bottom Grid */}
      {cashflow && (
        <div className={styles.bottomGrid}>
          {/* RESUMEN POR CUENTA */}
          <div className={styles.widgetCard}>
            <div className={styles.widgetHeader}>
              <div className={styles.widgetTitle}>
                Resumen por cuenta
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
              </div>
            </div>

            <table className={styles.accountTable}>
              <thead>
                <tr>
                  <th>Cuenta</th>
                  <th style={{ textAlign: 'right' }}>Ingresos</th>
                  <th style={{ textAlign: 'right' }}>Gastos</th>
                  <th style={{ textAlign: 'right' }}>Neto</th>
                </tr>
              </thead>
              <tbody>
                {cashflow.accounts.map((acc, index) => (
                  <tr key={index}>
                    <td>
                      <div className={styles.accCell}>
                        <div className={styles.accIcon} style={{ background: acc.logoBg }}>
                          {acc.bank === 'BBVA' ? (
                            <span style={{ color: 'white', fontSize: '8px', fontWeight: 800 }}>BBVA</span>
                          ) : acc.bank === 'Visa' ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                              <rect width="20" height="14" x="2" y="5" rx="2" />
                              <line x1="2" x2="22" y1="10" y2="10" />
                            </svg>
                          ) : acc.bank === 'Ahorro' ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                            </svg>
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                            </svg>
                          )}
                        </div>
                        <span className={styles.accName}>{acc.name}</span>
                      </div>
                    </td>
                    <td className={styles.accValue}>{formatCurrency(acc.ingresos)}</td>
                    <td className={styles.accValue}>{formatCurrency(acc.gastos)}</td>
                    <td className={acc.neto >= 0 ? styles.accNetPos : styles.accNetNeg}>
                      {acc.neto >= 0 ? '+' : ''}{formatCurrency(acc.neto)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <a className={styles.widgetLink}>Ver reporte por cuentas →</a>
          </div>

          {/* TOP GASTOS */}
          <div className={styles.widgetCard}>
            <div className={styles.widgetHeader}>
              <div className={styles.widgetTitle}>
                Top gastos
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
              </div>
              <div className={styles.dropdownSelect}>
                Por monto
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            <div className={styles.topList}>
              {cashflow.topGastos.map((gasto, index) => (
                <div key={index} className={styles.topItem}>
                  <div className={styles.topIcon} style={{ background: gasto.bg }}>{gasto.icon}</div>
                  <span className={styles.topName}>{gasto.name}</span>
                  <div className={styles.topBarWrap}>
                    <div className={styles.topTrack}>
                      <div className={styles.topFill} style={{ width: `${gasto.percentage * 5.5}%`, backgroundColor: '#f59e0b' }}></div>
                    </div>
                    <span className={styles.topPct}>{gasto.percentage}%</span>
                  </div>
                  <span className={styles.topVal}>{formatCurrency(gasto.value)}</span>
                </div>
              ))}
            </div>

            <a className={styles.widgetLink}>Ver todos los gastos →</a>
          </div>

          {/* REPORTES GUARDADOS */}
          <div className={styles.widgetCard}>
            <div className={styles.widgetHeader}>
              <div className={styles.widgetTitle}>
                Reportes guardados
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
              </div>
            </div>

            <div className={styles.savedList}>
              <div className={styles.savedItem}>
                <div className={styles.savedIcon} style={{ background: '#eff6ff' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
                    <rect x="3" y="14" width="3" height="6" rx="1" />
                    <rect x="9" y="9" width="3" height="11" rx="1" />
                    <rect x="15" y="4" width="3" height="16" rx="1" />
                  </svg>
                </div>
                <div className={styles.savedBody}>
                  <div className={styles.savedName}>Resumen mensual - Mayo 2024</div>
                  <div className={styles.savedSub}>Generado el 1 jun 2024</div>
                </div>
                <span className={styles.savedDots}>•••</span>
              </div>

              <div className={styles.savedItem}>
                <div className={styles.savedIcon} style={{ background: '#ecfdf5' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                    <path d="M22 12A10 10 0 0 0 12 2v10z" />
                  </svg>
                </div>
                <div className={styles.savedBody}>
                  <div className={styles.savedName}>Análisis de gastos por categoría</div>
                  <div className={styles.savedSub}>Generado el 31 may 2024</div>
                </div>
                <svg className={styles.savedArrow} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>

              <div className={styles.savedItem}>
                <div className={styles.savedIcon} style={{ background: '#fffbeb' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </div>
                <div className={styles.savedBody}>
                  <div className={styles.savedName}>Flujo de efectivo - Q2 2024</div>
                  <div className={styles.savedSub}>Generado el 30 may 2024</div>
                </div>
                <svg className={styles.savedArrow} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>

              <div className={styles.savedItem}>
                <div className={styles.savedIcon} style={{ background: '#f5f3ff' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2">
                    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                    <polyline points="16 7 22 7 22 13" />
                  </svg>
                </div>
                <div className={styles.savedBody}>
                  <div className={styles.savedName}>Rendimiento de inversiones</div>
                  <div className={styles.savedSub}>Generado el 28 may 2024</div>
                </div>
                <svg className={styles.savedArrow} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </div>

            <a className={styles.widgetLink}>Ver todos los reportes guardados →</a>
          </div>
        </div>
      )}

      {/* Banner inferior */}
      <div className={styles.tipBanner}>
        <div className={styles.tipLeft}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          <span>¿Necesitas un reporte personalizado? Crea reportes a la medida o programa envíos automáticos.</span>
        </div>
        <a className={styles.tipLink}>
          Crear reporte personalizado →
        </a>
      </div>
    </div>
  );
}
