import React from 'react';
import { dal } from '@/shared/services/dal';
import { InversionesClientWrapper } from '@/features/investments/components/InversionesClientWrapper';

export const dynamic = 'force-dynamic';

interface InversionesPageProps {
  params: Promise<{ lang: string }>;
}

export default async function InversionesPage({ params }: InversionesPageProps) {
  const { lang } = await params;

  // Load metrics and investments in parallel on the server
  const [metricsRes, investmentsRes] = await Promise.all([
    dal.getMetrics(),
    dal.getInvestmentsData()
  ]);

  const metrics = metricsRes.isOk ? metricsRes.value : null;
  const investments = investmentsRes.isOk ? investmentsRes.value : null;

  return (
    <InversionesClientWrapper
      initialMetrics={metrics}
      initialInvestments={investments}
      lang={lang || 'es'}
    />
  );
}
