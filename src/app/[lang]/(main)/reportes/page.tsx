import React, { Suspense } from 'react';
import styles from '@/features/reports/components/Reports.module.css';
import { Header } from '@/shared/ui/layout/Header/Header';
import { Button } from '@/shared/ui/forms/Button/Button';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { MetricsSection } from '@/shared/ui/layout/MetricsSection/MetricsSection';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import { Sparkline } from '@/shared/ui/display/Sparkline/Sparkline';
import { TipBanner } from '@/shared/ui/feedback/TipBanner/TipBanner';
import { formatCurrency } from '@/shared/utils/format';
import { dal } from '@/shared/services/dal';
import ReportChartsWrapper from '@/features/reports/components/ReportChartsWrapper';

interface ReportesPageProps {
  params: Promise<{ lang: string }>;
}

export default async function ReportesPage({ params }: ReportesPageProps) {
  const { lang } = await params;
  
  // Directly load metrics in Server Component without intermediate API fetch
  const metricsResult = await dal.getMetrics();
  if (metricsResult.isErr) {
    throw new Error(metricsResult.error.message);
  }
  const metrics = metricsResult.value;
  const repMetrics = metrics.reports;

  const headerActions = (
    <>
      <div className={styles.datepicker}>
        <Icon name="calendar" size={14} />
        <span>1 may 2024 – 31 may 2024</span>
        <Icon name="chevron-down" size={12} strokeWidth={2.5} />
      </div>
      <Button variant="secondary" style={{ gap: '0.4rem' }}>
        <Icon name="filter" size={14} strokeWidth={2.5} />
        Filtros
      </Button>
      <Button variant="primary" style={{ gap: '0.4rem' }}>
        <Icon name="download" size={14} />
        Exportar
        <Icon name="chevron-down" size={12} strokeWidth={2.5} />
      </Button>
    </>
  );

  return (
    <div className={styles.container}>
      <Header 
        greeting="Reportes"
        subtitle="Analiza tu información financiera y toma mejores decisiones."
        actions={headerActions}
      />

      {/* Metrics Grid */}
      {repMetrics && (
        <MetricsSection
          hero={{
            label: "Ahorro neto",
            value: formatCurrency(repMetrics.ahorroNeto.value),
            trend: {
              value: `${Math.abs(Number(repMetrics.ahorroNeto.trend)).toFixed(1)}%`,
              isPositive: Number(repMetrics.ahorroNeto.trend) >= 0,
              label: 'vs. mes anterior'
            },
            icon: (
              <Icon name="star" size={16} />
            ),
            sparklineData: metrics.ahorroTrend
          }}
          isLoading={false}
          skeletonCount={4}
          allowVisibilityToggle={true}
        >
          <MetricCard
            title="Ingresos totales"
            value={formatCurrency(repMetrics.ingresosTotales.value)}
            trend={{
              value: `${repMetrics.ingresosTotales.trend}%`,
              isPositive: true,
              label: 'vs. 1 abr – 30 abr 2024'
            }}
            iconBg="var(--color-success-light)"
            iconColor="var(--color-success)"
            icon={<Icon name="file" size={20} />}
            sparkline={<Sparkline data={metrics?.ingresosTrend || []} color="var(--color-success)" lang={lang} />}
          />

          <MetricCard
            title="Gastos totales"
            value={formatCurrency(repMetrics.gastosTotales.value)}
            trend={{
              value: `${repMetrics.gastosTotales.trend}%`,
              isPositive: false,
              isRising: true,
              label: 'vs. 1 abr – 30 abr 2024'
            }}
            isDanger={true}
            iconBg="var(--color-warning-light)"
            iconColor="var(--color-warning)"
            icon={<Icon name="shopping-bag" size={20} />}
            sparkline={<Sparkline data={metrics?.gastosTrend || []} color="var(--color-danger)" lang={lang} isInverted={true} />}
          />

          <MetricCard
            title="Tasa de ahorro"
            value={`${repMetrics.tasaAhorro.value}%`}
            trend={{
              value: `${repMetrics.tasaAhorro.trend} pp`,
              isPositive: true,
              label: 'vs. 1 abr – 30 abr 2024'
            }}
            iconBg="var(--color-primary-light)"
            iconColor="var(--color-primary)"
            icon={
              <span style={{ fontSize: '18px', fontWeight: 800, color: 'currentColor' }}>%</span>
            }
            isSensitive={false}
          />

          <MetricCard
            title="Transacciones realizadas"
            value={metrics?.transactionCount ?? 0}
            count="en el periodo"
            iconBg="var(--color-success-light)"
            iconColor="var(--color-success)"
            icon={<Icon name="list" size={20} />}
            isSensitive={false}
          />
        </MetricsSection>
      )}

      {/* Lazy loaded interactive charts component */}
      <ReportChartsWrapper lang={lang} />

      {/* Banner inferior */}
      <TipBanner
        text="¿Necesitas un reporte personalizado? Crea reportes a la medida o programa envíos automáticos."
        variant="warning"
        linkText="Crear reporte personalizado"
      />
    </div>
  );
}
