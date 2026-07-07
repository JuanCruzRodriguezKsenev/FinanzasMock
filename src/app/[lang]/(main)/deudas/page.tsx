import React from 'react';
import { dal } from '@/shared/services/dal';
import DebtsClient from '@/features/debts/components/DebtsClient';

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function DebtsPage({ params }: PageProps) {
  await params;
  const debtsResult = await dal.getDebts();

  if (debtsResult.isErr) {
    throw new Error(debtsResult.error.message);
  }

  return <DebtsClient initialDebts={debtsResult.value} />;
}
