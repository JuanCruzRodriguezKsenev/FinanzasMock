import React from 'react';
import { dal } from '@/shared/services/dal';
import { IntegracionesClientWrapper } from '@/features/integraciones/components/IntegracionesClientWrapper';

export const dynamic = 'force-dynamic';

export default async function IntegracionesPage() {
    const res = await dal.getIntegrations();
    const integrations = res.isOk ? res.value : [];

    return (
        <IntegracionesClientWrapper
            initialIntegrations={integrations}
        />
    );
}
