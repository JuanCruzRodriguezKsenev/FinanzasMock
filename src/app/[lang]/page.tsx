"use client";

import React, { useState, useEffect, use } from 'react';
import { Header } from '@/shared/ui/Header/Header';
import { MetricsGrid } from '@/features/dashboard/components/MetricsGrid';
import { InteractiveDashboard } from '@/features/dashboard/components/InteractiveDashboard';
import styles from '@/features/dashboard/styles/Dashboard.module.css';

interface DashboardPageProps {
    params: Promise<{ lang: string }>;
}

export default function DashboardPage({ params }: DashboardPageProps) {
    const { lang } = use(params);
    const [profile, setProfile] = useState<{ name: string } | null>(null);

    useEffect(() => {
        fetch('/api/profile')
            .then(res => res.json())
            .then(data => {
                if (data && data.name) {
                    setProfile(data);
                }
            })
            .catch(err => console.error('Error fetching profile on dashboard', err));
    }, []);

    const firstName = profile?.name ? profile.name.split(' ')[0] : 'Alejandro';
    const greeting = lang === 'en' ? `Hello, ${firstName}! 👋` : `¡Hola, ${firstName}! 👋`;
    const subtitle = lang === 'en' ? 'Here is the summary of your finances' : 'Aquí tienes el resumen de tus finanzas';

    return (
        <div className={styles.container}>
            <Header
                greeting={greeting}
                subtitle={subtitle}
            />

            <MetricsGrid />

            <InteractiveDashboard />
        </div>
    );
}
