
import React from 'react';
import { dal } from '@/shared/services/dal';
import { FacturacionClientWrapper } from '@/features/facturacion/components/FacturacionClientWrapper';

export const dynamic = 'force-dynamic';

export default async function FacturacionPage() {
    const res = await dal.getBillingData();
    const billingData = res.isOk ? res.value : {
        metrics: { invoiced: 0, collected: 0, pending: 0, count: 0 },
        invoices: [],
        invoicedTrend: []
    };

    return (
        <FacturacionClientWrapper
            initialBillingData={billingData}
        />
    );
}

