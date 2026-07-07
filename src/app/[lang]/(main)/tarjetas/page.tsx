import React from 'react';
import { dal } from '@/shared/services/dal';
import CardsClient from '@/features/accounts/components/CardsClient';

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function CardsPage({ params }: PageProps) {
  await params;
  
  // Parallel fetch to avoid waterfalls
  const [cardsResult, accountsResult] = await Promise.all([
    dal.getCards(),
    dal.getAccounts()
  ]);

  if (cardsResult.isErr) {
    throw new Error(cardsResult.error.message);
  }
  if (accountsResult.isErr) {
    throw new Error(accountsResult.error.message);
  }

  return (
    <CardsClient
      initialCards={cardsResult.value}
      accounts={accountsResult.value}
    />
  );
}
