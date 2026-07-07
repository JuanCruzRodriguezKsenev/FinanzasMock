"use client";

import React, { createContext, useState, useEffect, useContext } from 'react';
import type { ProfileData } from '@/shared/db/db';
import { updateProfileAction } from '@/shared/services/actions';

interface ProfileContextType {
    profile: ProfileData;
    loading: boolean;
    error: string | null;
    updateProfile: (data: Partial<ProfileData>) => Promise<ProfileData>;
    refreshProfile: () => Promise<void>;
}

export const DEFAULT_PROFILE: ProfileData = {
    name: 'Alejandro López',
    email: 'alejandro@correo.com',
    phone: '+52 55 1234 5678',
    currency: 'Peso mexicano (MXN)',
    timezone: '(GMT-06:00) Ciudad de México',
    bio: 'Apasionado por las finanzas y la tecnología.',
    theme: 'Oscuro',
    defaultView: 'Dashboard',
    fastLogin: true,
    weeklyStart: 'Lunes',
    dateFormat: 'DD/MM/YYYY',
    numberFormat: '1,234.56',
    roundAmounts: false,
    includeTransfers: true,
    defaultAccount: 'Cuenta Principal - BBVA',
    planName: 'Básico',
    planBilling: 'Mensual',
    planNextCharge: ''
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children, initialProfile }: { children: React.ReactNode; initialProfile?: ProfileData | null }) {
    const [profile, setProfile] = useState<ProfileData>(() => ({
        ...DEFAULT_PROFILE,
        ...(initialProfile || {})
    }));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Sync theme if it changes dynamically
    useEffect(() => {
        if (!profile || !profile.theme) return;
        
        if (profile.theme === 'Oscuro' || profile.theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else if (profile.theme === 'Claro' || profile.theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
        } else if (profile.theme === 'Sistema') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', systemTheme);
        }
    }, [profile.theme]);

    async function updateProfile(newData: Partial<ProfileData>): Promise<ProfileData> {
        try {
            // Optimistic update
            setProfile(prev => ({ ...prev, ...newData }));
            
            const res = await updateProfileAction(newData);
            if (res.isOk) {
                setProfile(prev => ({ ...prev, ...res.value }));
                return res.value;
            } else {
                throw new Error(res.error.message || 'Error al guardar');
            }
        } catch (err) {
            console.error('Error updating profile:', err);
            setError((err as Error).message);
            throw err;
        }
    }

    async function refreshProfile() {
        // No-op on client as server components revalidate layout path
    }

    return (
        <ProfileContext.Provider value={{ profile, loading, error, updateProfile, refreshProfile }}>
            {children}
        </ProfileContext.Provider>
    );
}

export function useProfileContext() {
    const context = useContext(ProfileContext);
    if (context === undefined) {
        throw new Error('useProfileContext must be used within a ProfileProvider');
    }
    return context;
}

