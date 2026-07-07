"use client";

import React from 'react';
import dynamic from 'next/dynamic';

const ReportCharts = dynamic(
  () => import('./ReportCharts'),
  { 
    ssr: false, 
    loading: () => (
      <div style={{ height: 400, background: 'rgba(255,255,255,0.02)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)' }}>
        Cargando gráficos interactivos...
      </div>
    ) 
  }
);

interface ReportChartsWrapperProps {
  lang: string;
}

export default function ReportChartsWrapper({ lang }: ReportChartsWrapperProps) {
  return <ReportCharts lang={lang} />;
}
