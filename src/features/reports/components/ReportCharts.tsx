"use client";

import React, { useState, useEffect } from 'react';
import styles from '@/features/reports/components/Reports.module.css';
import { Card } from '@/shared/ui/display/Card/Card';
import { Table } from '@/shared/ui/display/Table/Table';
import { Tabs } from '@/shared/ui/controls/Tabs/Tabs';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import { BankLogo } from '@/shared/ui/display/BankLogo/BankLogo';
import { formatCurrency } from '@/shared/utils/format';
import { getCashflowQuery } from '@/shared/services/actions';
import { ChartTooltip } from '@/shared/ui/display/ChartTooltip/ChartTooltip';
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

interface ReportChartsProps {
  lang: string;
}

export default function ReportCharts({ lang }: ReportChartsProps) {
  const [cashflow, setCashflow] = useState<CashflowData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Resumen');

  useEffect(() => {
    async function fetchCashflow() {
      try {
        const data = await getCashflowQuery();
        setCashflow(data as any);
      } catch (error) {
        console.error('Error fetching cashflow in ReportCharts:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchCashflow();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '4rem 0', textAlign: 'center', color: 'var(--text-light)' }}>
        Cargando gráficos interactivos...
      </div>
    );
  }

  if (!cashflow) return null;

  // Pre-process waterfall data for stacked bar representation
  const processedWaterfall = (() => {
    let current = 0;
    return cashflow.waterfall.map((item) => {
      let spacer = 0;
      let val = Math.abs(item.value);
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
  })();

  const tabs = [
    { key: 'Resumen', label: lang === 'en' ? 'Summary' : 'Resumen' },
    { key: 'Ingresos', label: lang === 'en' ? 'Income' : 'Ingresos' },
    { key: 'Gastos', label: lang === 'en' ? 'Expenses' : 'Gastos' },
    { key: 'Flujo de efectivo', label: lang === 'en' ? 'Cashflow' : 'Flujo de efectivo' },
    { key: 'Cuentas', label: lang === 'en' ? 'Accounts' : 'Cuentas' },
    { key: 'Inversiones', label: lang === 'en' ? 'Investments' : 'Inversiones' },
    { key: 'Impuestos', label: lang === 'en' ? 'Taxes' : 'Impuestos' }
  ];

  const getWaterfallColor = (type: string) => {
    if (type === 'expense') return 'var(--color-danger)';
    if (type === 'final') return 'var(--color-primary)';
    return 'var(--color-success)';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* Tabs */}
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        className={styles.navTabs}
      />

      {/* Main Grid */}
      <div className={styles.mainGrid}>
        {/* INGRESOS Y GASTOS */}
        <div className={`${styles.widgetCard} ${styles.chartCard}`}>
          <div className={styles.widgetHeader}>
            <div className={styles.widgetTitle}>
              {lang === 'en' ? 'Income & Expenses' : 'Ingresos y gastos'}
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <div className={styles.periodSelect}>
              {lang === 'en' ? 'Monthly' : 'Mensual'}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          <div className={styles.igLegend}>
            <div className={styles.legendItem}>
              <span className={styles.legendDot} style={{ background: 'var(--color-success)' }}></span> {lang === 'en' ? 'Income' : 'Ingresos'}
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendDot} style={{ background: 'var(--color-warning)' }}></span> {lang === 'en' ? 'Expenses' : 'Gastos'}
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendDash}></span> {lang === 'en' ? 'Net savings' : 'Ahorro neto'}
            </div>
          </div>

          <div className={styles.igChartArea}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <ComposedChart data={cashflow.monthly} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--text-light)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-light)" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  content={
                    <ChartTooltip
                      valueFormatter={(v) => formatCurrency(Number(v || 0))}
                    />
                  }
                />
                <Bar dataKey="ingresos" fill="var(--color-success)" radius={[3, 3, 0, 0]} maxBarSize={14} />
                <Bar dataKey="gastos" fill="var(--color-warning)" radius={[3, 3, 0, 0]} maxBarSize={14} />
                <Line dataKey="ahorro" stroke="var(--color-primary)" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 4, fill: '#fff', stroke: 'var(--color-primary)', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.igTipBanner}>
            <Icon name="alert" size={14} stroke="var(--color-warning)" style={{ flexShrink: 0 }} />
            <span>
              {lang === 'en' 
                ? <>Your net savings in May was <strong style={{ color: 'var(--color-primary)' }}>$8,270.00</strong>, 32.1% more than the previous month.</>
                : <>Tu ahorro neto en mayo fue de <strong style={{ color: 'var(--color-primary)' }}>$8,270.00</strong>, un 32.1% más que el mes anterior.</>
              }
            </span>
          </div>
          <a className={styles.widgetLink}>{lang === 'en' ? 'View details →' : 'Ver detalle →'}</a>
        </div>

        {/* GASTOS POR CATEGORÍA */}
        <div className={`${styles.widgetCard} ${styles.chartCard}`}>
          <div className={styles.widgetHeader}>
            <div className={styles.widgetTitle}>
              {lang === 'en' ? 'Expenses by category' : 'Gastos por categoría'}
              <Icon name="alert" size={13} stroke="var(--text-light)" />
            </div>
            <div className={styles.dropdownSelect}>
              {lang === 'en' ? 'Percentage' : 'Porcentaje'}
              <Icon name="chevron-down" size={12} strokeWidth={2.5} />
            </div>
          </div>

          <div className={styles.catDonutRow}>
            <div className={styles.catDonutWrap}>
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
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
                    content={
                      <ChartTooltip
                        valueFormatter={(v) => formatCurrency(Number(v || 0))}
                      />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className={styles.catDonutCenter}>
                <span className={styles.catDonutValue}>$16,380.00</span>
                <span className={styles.catDonutCenterLabel}>Total</span>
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

          <a className={styles.widgetLink}>{lang === 'en' ? 'View all categories →' : 'Ver todas las categorías →'}</a>
        </div>

        {/* FLUJO DE EFECTIVO (Waterfall) */}
        <div className={`${styles.widgetCard} ${styles.chartCard}`}>
          <div className={styles.widgetHeader}>
            <div className={styles.widgetTitle}>
              {lang === 'en' ? 'Cashflow' : 'Flujo de efectivo'}
              <Icon name="alert" size={13} stroke="var(--text-light)" />
            </div>
            <div className={styles.periodSelect}>
              {lang === 'en' ? 'Monthly' : 'Mensual'}
              <Icon name="chevron-down" size={12} strokeWidth={2.5} />
            </div>
          </div>

          <div className={styles.wfChartArea}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={processedWaterfall} margin={{ top: 15, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-light)" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-light)" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  content={
                    <ChartTooltip
                      valueFormatter={(v, name, item) => item?.payload?.displayValue || String(v)}
                    />
                  }
                />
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
            <span>{lang === 'en' ? 'Initial\nbalance' : 'Saldo\ninicial'}</span>
            <span>{lang === 'en' ? 'Expenses' : 'Gastos'}</span>
            <span>{lang === 'en' ? 'Dividend\nincome' : 'Ingresos\ndividendos'}</span>
            <span>{lang === 'en' ? 'Other\nincome' : 'Otros\ningresos'}</span>
            <span>{lang === 'en' ? 'Final balance' : 'Saldo final'}</span>
          </div>

          <a className={styles.widgetLink}>{lang === 'en' ? 'View detailed cashflow →' : 'Ver flujo de efectivo detallado →'}</a>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className={styles.bottomGrid}>
        {/* RESUMEN POR CUENTA */}
        <div className={styles.widgetCard}>
          <div className={styles.widgetHeader}>
            <div className={styles.widgetTitle}>
              {lang === 'en' ? 'Account summary' : 'Resumen por cuenta'}
              <Icon name="alert" size={13} stroke="var(--text-light)" />
            </div>
          </div>

          <Table
            headers={lang === 'en' ? ['Account', 'Income', 'Expenses', 'Net'] : ['Cuenta', 'Ingresos', 'Gastos', 'Neto']}
            data={cashflow.accounts}
            className={styles.accountTable}
            renderRow={(acc, index) => (
              <tr key={index}>
                <td>
                  <div className={styles.accCell}>
                    <div className={styles.accIcon} style={{ background: acc.logoBg }}>
                      <BankLogo bank={acc.bank} size={14} />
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
            )}
          />

          <a className={styles.widgetLink}>{lang === 'en' ? 'View report by accounts →' : 'Ver reporte por cuentas →'}</a>
        </div>

        {/* TOP GASTOS */}
        <div className={styles.widgetCard}>
          <div className={styles.widgetHeader}>
            <div className={styles.widgetTitle}>
              {lang === 'en' ? 'Top expenses' : 'Top gastos'}
              <Icon name="alert" size={13} stroke="var(--text-light)" />
            </div>
            <div className={styles.dropdownSelect}>
              {lang === 'en' ? 'By amount' : 'Por monto'}
              <Icon name="chevron-down" size={12} strokeWidth={2.5} />
            </div>
          </div>

          <div className={styles.topList}>
            {cashflow.topGastos.map((gasto, index) => (
              <div key={index} className={styles.topItem}>
                <div className={styles.topIcon} style={{ background: gasto.bg }}>{gasto.icon}</div>
                <span className={styles.topName}>{gasto.name}</span>
                <div className={styles.topBarWrap}>
                  <div className={styles.topTrack}>
                    <div className={styles.topFill} style={{ width: `${gasto.percentage * 5.5}%` }}></div>
                  </div>
                  <span className={styles.topPct}>{gasto.percentage}%</span>
                </div>
                <span className={styles.topVal}>{formatCurrency(gasto.value)}</span>
              </div>
            ))}
          </div>

          <a className={styles.widgetLink}>{lang === 'en' ? 'View all expenses →' : 'Ver todos los gastos →'}</a>
        </div>

        {/* REPORTES GUARDADOS */}
        <div className={styles.widgetCard}>
          <div className={styles.widgetHeader}>
            <div className={styles.widgetTitle}>
              {lang === 'en' ? 'Saved reports' : 'Reportes guardados'}
              <Icon name="alert" size={13} stroke="var(--text-light)" />
            </div>
          </div>

          <div className={styles.savedList}>
            <div className={styles.savedItem}>
              <div className={styles.savedIcon} style={{ background: '#eff6ff' }}>
                <Icon name="chart-bar" size={16} stroke="#3b82f6" />
              </div>
              <div className={styles.savedBody}>
                <div className={styles.savedName}>{lang === 'en' ? 'Monthly summary - May 2024' : 'Resumen mensual - Mayo 2024'}</div>
                <div className={styles.savedSub}>{lang === 'en' ? 'Generated on Jun 1, 2024' : 'Generado el 1 jun 2024'}</div>
              </div>
              <span className={styles.savedDots}>•••</span>
            </div>

            <div className={styles.savedItem}>
              <div className={styles.savedIcon} style={{ background: '#ecfdf5' }}>
                <Icon name="chart-pie" size={16} stroke="#10b981" />
              </div>
              <div className={styles.savedBody}>
                <div className={styles.savedName}>{lang === 'en' ? 'Expense analysis by category' : 'Análisis de gastos por categoría'}</div>
                <div className={styles.savedSub}>{lang === 'en' ? 'Generated on May 31, 2024' : 'Generado el 31 may 2024'}</div>
              </div>
              <Icon name="chevron-right" size={14} className={styles.savedArrow} />
            </div>

            <div className={styles.savedItem}>
              <div className={styles.savedIcon} style={{ background: '#fffbeb' }}>
                <Icon name="activity" size={16} stroke="#f59e0b" />
              </div>
              <div className={styles.savedBody}>
                <div className={styles.savedName}>{lang === 'en' ? 'Cashflow - Q2 2024' : 'Flujo de efectivo - Q2 2024'}</div>
                <div className={styles.savedSub}>{lang === 'en' ? 'Generated on May 30, 2024' : 'Generado el 30 may 2024'}</div>
              </div>
              <Icon name="chevron-right" size={14} className={styles.savedArrow} />
            </div>

            <div className={styles.savedItem}>
              <div className={styles.savedIcon} style={{ background: '#f5f3ff' }}>
                <Icon name="trending-up" size={16} stroke="#8b5cf6" />
              </div>
              <div className={styles.savedBody}>
                <div className={styles.savedName}>{lang === 'en' ? 'Investment performance' : 'Rendimiento de inversiones'}</div>
                <div className={styles.savedSub}>{lang === 'en' ? 'Generated on May 28, 2024' : 'Generado el 28 may 2024'}</div>
              </div>
              <Icon name="chevron-right" size={14} className={styles.savedArrow} />
            </div>
          </div>

          <a className={styles.widgetLink}>{lang === 'en' ? 'View all saved reports →' : 'Ver todos los reportes guardados →'}</a>
        </div>
      </div>
    </div>
  );
}
