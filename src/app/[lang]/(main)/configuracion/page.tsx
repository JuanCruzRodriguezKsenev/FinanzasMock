import React from 'react';
import { dal } from '@/shared/services/dal';
import { ConfiguracionClientWrapper } from '@/features/configuracion/components/ConfiguracionClientWrapper';

export const dynamic = 'force-dynamic';

export default async function ConfiguracionPage() {
    const res = await dal.getProfile();
    const profile = res.isOk ? res.value : null;

    return (
        <ConfiguracionClientWrapper initialProfile={profile} />
    );
}
