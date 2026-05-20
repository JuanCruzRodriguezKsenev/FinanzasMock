"use client";

import React from 'react';
import styles from '../styles/Dashboard.module.css';
import { Card } from '@/shared/ui/Card/Card';
import { Header } from '@/shared/ui/Header/Header';
import { Button } from '@/shared/ui/Button/Button';
import Link from 'next/link';

export const DashboardView: React.FC = () => {
    return (
        <div className={styles.container}>
            <Header 
                greeting="¡Hola, Alejandro! 👋" 
                subtitle="Aquí tienes el resumen de tus finanzas"
                onActionClick={() => console.log('Nueva transacción')}
            />

            {/* Métricas */}
            <div className={styles.metricsGrid}>
                <Card className={styles.metricCard}>
                    <div className={styles.metricCardHeader}>
                        <span className={styles.metricCardTitle}>Saldo total</span>
                        <div className={`${styles.metricIconBox} ${styles.iconSaldo}`}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
                        </div>
                    </div>
                    <div className={styles.metricValue}>$24,530.00</div>
                    <div className={`${styles.metricTrend} ${styles.trendUp}`}>↑ 8.5% <span className={styles.trendLabel}>vs. abr 2024</span></div>
                    <div className={styles.metricSparkline}>
                        <svg width="100%" height="100%" viewBox="0 0 120 32" preserveAspectRatio="none">
                            <path d="M0,22 Q20,8 40,20 T80,10 T120,4" fill="none" stroke="#3b82f6" strokeWidth="1.75"/>
                            <path d="M0,22 Q20,8 40,20 T80,10 T120,4 L120,32 L0,32 Z" fill="#3b82f6" opacity="0.07"/>
                        </svg>
                    </div>
                </Card>

                <Card className={styles.metricCard}>
                    <div className={styles.metricCardHeader}>
                        <span className={styles.metricCardTitle}>Ingresos</span>
                        <div className={`${styles.metricIconBox} ${styles.iconIngresos}`}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
                        </div>
                    </div>
                    <div className={styles.metricValue}>$8,560.00</div>
                    <div className={`${styles.metricTrend} ${styles.trendUp}`}>↑ 12.3% <span className={styles.trendLabel}>vs. abr 2024</span></div>
                    <div className={styles.metricSparkline}>
                        <svg width="100%" height="100%" viewBox="0 0 120 32" preserveAspectRatio="none">
                            <path d="M0,26 Q30,16 60,12 T120,2" fill="none" stroke="#10b981" strokeWidth="1.75"/>
                            <path d="M0,26 Q30,16 60,12 T120,2 L120,32 L0,32 Z" fill="#10b981" opacity="0.07"/>
                        </svg>
                    </div>
                </Card>

                <Card className={styles.metricCard}>
                    <div className={styles.metricCardHeader}>
                        <span className={styles.metricCardTitle}>Gastos</span>
                        <div className={`${styles.metricIconBox} ${styles.iconGastos}`}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
                        </div>
                    </div>
                    <div className={styles.metricValue}>$3,450.00</div>
                    <div className={`${styles.metricTrend} ${styles.trendDown}`}>↓ 4.7% <span className={styles.trendLabel}>vs. abr 2024</span></div>
                    <div className={styles.metricSparkline}>
                        <svg width="100%" height="100%" viewBox="0 0 120 32" preserveAspectRatio="none">
                            <path d="M0,4 Q40,10 80,22 T120,26" fill="none" stroke="#f43f5e" strokeWidth="1.75"/>
                            <path d="M0,4 Q40,10 80,22 T120,26 L120,32 L0,32 Z" fill="#f43f5e" opacity="0.07"/>
                        </svg>
                    </div>
                </Card>

                <Card className={styles.metricCard}>
                    <div className={styles.metricCardHeader}>
                        <span className={styles.metricCardTitle}>Ahorro del mes</span>
                        <div className={`${styles.metricIconBox} ${styles.iconAhorro}`}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                        </div>
                    </div>
                    <div className={styles.metricValue}>$5,110.00</div>
                    <div className={`${styles.metricTrend} ${styles.trendUp}`}>↑ 20.8% <span className={styles.trendLabel}>vs. abr 2024</span></div>
                    <div className={styles.metricSparkline}>
                        <svg width="100%" height="100%" viewBox="0 0 120 32" preserveAspectRatio="none">
                            <path d="M0,24 Q30,18 60,8 T120,2" fill="none" stroke="#8b5cf6" strokeWidth="1.75"/>
                            <path d="M0,24 Q30,18 60,8 T120,2 L120,32 L0,32 Z" fill="#8b5cf6" opacity="0.07"/>
                        </svg>
                    </div>
                </Card>
            </div>

            {/* Grid principal */}
            <div className={styles.dashboardGrid}>
                <div className={styles.dashboardLeftColumn}>
                    {/* Cashflow */}
                    <Card>
                        <div className={styles.widgetHeader}>
                            <div className={styles.widgetTitleWrap}>
                                <h2 className={styles.widgetTitle}>Resumen de flujo de efectivo</h2>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                            </div>
                            <select className={styles.chartPeriodSelect}>
                                <option>Diario</option><option>Semanal</option><option>Mensual</option>
                            </select>
                        </div>
                        <div className={styles.chartLegend}>
                            <span className={styles.chartLegendItem}><span className={styles.legendDotSm} style={{background:'#10b981'}}></span> Ingresos</span>
                            <span className={styles.chartLegendItem}><span className={styles.legendDotSm} style={{background:'#f43f5e'}}></span> Gastos</span>
                            <span className={styles.chartLegendItem}><span className={styles.legendDotSm} style={{background:'#0a52f5'}}></span> Ahorro</span>
                        </div>
                        <div className={styles.chartAreaWrapper}>
                            <div className={`${styles.chartYAxis} ${styles.leftAxis}`}>
                                <span>$10k</span><span>$8k</span><span>$6k</span><span>$4k</span><span>$2k</span><span>$0</span>
                            </div>
                            <div className={styles.chartInner}>
                                <div className={styles.chartGridLines}>
                                    <div className={styles.chartGridLine}></div><div className={styles.chartGridLine}></div>
                                    <div className={styles.chartGridLine}></div><div className={styles.chartGridLine}></div>
                                    <div className={styles.chartGridLine}></div><div className={styles.chartGridLine}></div>
                                </div>
                                <div className={styles.chartBarsRow}>
                                    {[62, 82, 55, 72, 50, 65, 88, 45].map((h, i) => (
                                        <div key={i} className={styles.barGroup}>
                                            <div className={`${styles.bar} ${styles.barIncome}`} style={{height: `${h}%`}}></div>
                                            <div className={`${styles.bar} ${styles.barExpense}`} style={{height: `${h*0.6}%`}}></div>
                                        </div>
                                    ))}
                                </div>
                                <svg className={styles.savingLineSvg} viewBox="0 0 700 200" preserveAspectRatio="none">
                                    <polyline points="44,130 131,98 219,140 306,112 394,148 481,155 569,94 656,168" fill="none" stroke="#0a52f5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    {[ [44,130], [131,98], [219,140], [306,112], [394,148], [481,155], [569,94], [656,168] ].map(([x,y], i) => (
                                        <circle key={i} cx={x} cy={y} r="4" fill="white" stroke="#0a52f5" strokeWidth="2"/>
                                    ))}
                                </svg>
                            </div>
                            <div className={`${styles.chartYAxis} ${styles.rightAxis}`}>
                                <span>$6k</span><span>$4k</span><span>$2k</span><span>$0</span><span>-$2k</span><span>-$4k</span>
                            </div>
                        </div>
                        <div className={styles.chartXAxis}>
                            <span>1 may</span><span>5 may</span><span>10 may</span><span>15 may</span><span>20 may</span><span>25 may</span><span>31 may</span>
                        </div>
                    </Card>

                    {/* Transacciones + Donut */}
                    <div className={styles.bottomWidgetsGrid}>
                        <Card noPadding>
                            <div className={`${styles.widgetHeader} ${styles.transaccionesWidgetHeader}`}>
                                <h3 className={styles.widgetTitle}>Transacciones recientes</h3>
                                <Link href="/transacciones" className={styles.widgetLink}>Ver todas</Link>
                            </div>
                            <table className={styles.listTable}>
                                <tbody>
                                    {[
                                        { name: 'Supermercado La Estación', meta: '31 may 2024 · Alimentación', amount: '-$85.40', type: 'minus', bg: '#fee2e2', stroke: '#f43f5e', icon: <><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" x2="21" y1="6" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></> },
                                        { name: 'Salario - Empresa S.A.', meta: '30 may 2024 · Ingresos', amount: '+$2,800.00', type: 'plus', bg: '#d1fae5', stroke: '#10b981', icon: <><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 3H8a2 2 0 0 0-2 2v2h12V5a2 2 0 0 0-2-2z"/></> },
                                        { name: 'Netflix', meta: '29 may 2024 · Entretenimiento', amount: '-$15.99', type: 'minus', bg: '#141414', stroke: '#E50914', icon: <path d="M7 3h3l4 9.5V3h3v18h-3l-4-9.5V21H7V3z" fill="#E50914"/> },
                                    ].map((t, i) => (
                                        <tr key={i} className={styles.listTableRow}>
                                            <td className={`${styles.listTableCell} ${styles.txnIconCell}`}>
                                                <div className={styles.txnIconCircle} style={{background: t.bg}}>
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={t.stroke} strokeWidth="2">{t.icon}</svg>
                                                </div>
                                            </td>
                                            <td className={styles.listTableCell}>
                                                <div className={styles.txnName}>{t.name}</div>
                                                <div className={styles.txnMeta}>{t.meta}</div>
                                            </td>
                                            <td className={`${styles.listTableCell} ${styles.txnAmountCell}`}>
                                                <span className={`${styles.txnAmount} ${t.type === 'plus' ? styles.amountPlus : styles.amountMinus}`}>{t.amount}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </Card>

                        <Card>
                            <div className={styles.widgetHeader}>
                                <h3 className={styles.widgetTitle}>Distribución de gastos</h3>
                                <a href="#" className={styles.widgetLink}>Ver reporte</a>
                            </div>
                            <div className={styles.donutLayout}>
                                <div className={styles.donutRingChart} style={{background:'conic-gradient(#0a52f5 0% 34%,#10b981 34% 59%,#f59e0b 59% 74%,#8b5cf6 74% 84%,#cbd5e1 84% 100%)'}}>
                                    <div className={styles.donutCenterCutout}>
                                        <span className={styles.donutCenterValue}>$3,450</span>
                                        <span className={styles.donutCenterLabel}>Total gastos</span>
                                    </div>
                                </div>
                                <div className={styles.donutLegend}>
                                    {[
                                        { label: 'Vivienda', pct: '34%', val: '$1,173', color: '#0a52f5' },
                                        { label: 'Alimentación', pct: '25%', val: '$863', color: '#10b981' },
                                        { label: 'Transporte', pct: '15%', val: '$518', color: '#f59e0b' },
                                        { label: 'Otros', pct: '16%', val: '$551', color: '#cbd5e1' },
                                    ].map((l, i) => (
                                        <div key={i} className={styles.donutLegendRow}>
                                            <div className={styles.donutLegendLeft}><span className={styles.legendDotSm} style={{background: l.color}}></span> {l.label}</div>
                                            <div className={styles.donutLegendRight}><strong>{l.pct}</strong> <span>{l.val}</span></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>

                <div className={styles.dashboardRightColumn}>
                    <Card>
                        <div className={styles.widgetHeader}>
                            <h3 className={styles.widgetTitle}>Presupuesto mayo</h3>
                            <Link href="/presupuestos" className={styles.widgetLink}>Ver detalles</Link>
                        </div>
                        <div className={styles.donutBox}>
                            <div className={styles.donutRingChart} style={{background:'conic-gradient(#0a52f5 0% 65%,#f1f5f9 65% 100%)'}}>
                                <div className={styles.donutCenterCutout}>
                                    <span className={styles.donutCenterValue}>65%</span>
                                    <span className={styles.donutCenterLabel}>Utilizado</span>
                                </div>
                            </div>
                        </div>
                        <div className={styles.budgetRows}>
                            {[
                                { label: 'Vivienda', color: '#0a52f5', amount: '$1,200 / $1,800' },
                                { label: 'Alimentación', color: '#10b981', amount: '$650 / $1,000' },
                                { label: 'Transporte', color: '#f59e0b', amount: '$250 / $400' },
                            ].map((b, i) => (
                                <div key={i} className={styles.budgetRow}>
                                    <div className={styles.budgetLabel}><span className={styles.legendDotSm} style={{background: b.color}}></span> {b.label}</div>
                                    <span className={styles.budgetAmounts}>{b.amount}</span>
                                </div>
                            ))}
                        </div>
                        <div className={styles.budgetTotalRow}>
                            <span className={styles.budgetTotalLabel}>Total</span>
                            <span className={styles.budgetTotalValue}>$2,450 / $4,000</span>
                        </div>
                    </Card>

                    <Card>
                        <div className={styles.widgetHeader}>
                            <h3 className={styles.widgetTitle}>Metas</h3>
                            <Link href="/metas" className={styles.widgetLink}>Ver todas</Link>
                        </div>
                        {[
                            { name: 'Fondo de emergencia', amounts: '$3,200 / $10,000', pct: '32%', color: '#10b981', date: 'Dic 2024', tag: 'Meta prioritaria' },
                            { name: 'Viaje a Japón', amounts: '$1,450 / $5,000', pct: '29%', color: '#3b82f6', date: 'May 2025', tag: 'Meta secundaria' },
                        ].map((m, i) => (
                            <div key={i} className={styles.metaBlock}>
                                <div className={styles.metaTopRow}><span className={styles.metaName}>{m.name}</span><span className={styles.metaAmounts}>{m.amounts}</span></div>
                                <div className={styles.metaPctRow}><span className={styles.metaPct}>{m.pct}</span></div>
                                <div className={styles.metaProgressTrack}><div className={styles.metaProgressFill} style={{width: m.pct, background: m.color}}></div></div>
                                <div className={styles.metaFooterRow}><span className={styles.metaTag}>{m.tag}</span><span className={styles.metaDate}>{m.date}</span></div>
                            </div>
                        ))}
                        <Button variant="secondary" className={styles.newMetaBtn}>+ Nueva meta</Button>
                    </Card>
                </div>
            </div>
        </div>
    );
};
