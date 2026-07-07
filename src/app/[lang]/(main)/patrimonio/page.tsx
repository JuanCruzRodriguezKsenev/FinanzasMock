import React from 'react';
import { dal } from '@/shared/services/dal';
import WealthClient from '@/features/wealth/components/WealthClient';

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function WealthPage({ params }: PageProps) {
  await params;
  const assetsResult = await dal.getWealthAssets();

  if (assetsResult.isErr) {
    throw new Error(assetsResult.error.message);
  }

  return <WealthClient initialAssets={assetsResult.value} />;
}
