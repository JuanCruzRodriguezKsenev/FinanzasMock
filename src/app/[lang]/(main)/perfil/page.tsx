import React from 'react';
import { dal } from '@/shared/services/dal';
import { PerfilClientWrapper } from '@/features/perfil/components/PerfilClientWrapper';

export const dynamic = 'force-dynamic';

export default async function PerfilPage() {
    const res = await dal.getProfile();
    const profile = res.isOk ? res.value : null;

    return (
        <PerfilClientWrapper initialProfile={profile} />
    );
}
