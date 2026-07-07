import React from 'react';
import { dal } from '@/shared/services/dal';
import { MejorarPlanClientWrapper } from '@/features/mejorar-plan/components/MejorarPlanClientWrapper';

export const dynamic = 'force-dynamic';

interface PageProps {
    params: Promise<{ lang: string }>;
}

export default async function MejorarPlanPage({ params }: PageProps) {
    const { lang } = await params;
    const plansRes = await dal.getPlansAndFaqs(lang || 'es');
    const { plans, faqs } = plansRes.isOk ? plansRes.value : { plans: [], faqs: [] };

    return (
        <MejorarPlanClientWrapper 
            initialPlans={plans}
            initialFaqs={faqs}
            lang={lang || 'es'}
        />
    );
}
