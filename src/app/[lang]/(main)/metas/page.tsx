import React from 'react';
import { dal } from '@/shared/services/dal';
import GoalsClient from '@/features/goals/components/GoalsClient';

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function GoalsPage({ params }: PageProps) {
    await params;
    const goalsResult = await dal.getGoals();

    if (goalsResult.isErr) {
        throw new Error(goalsResult.error.message);
    }

    return <GoalsClient initialGoals={goalsResult.value} />;
}
