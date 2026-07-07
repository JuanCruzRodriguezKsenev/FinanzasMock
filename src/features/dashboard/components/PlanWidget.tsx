"use client";

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Card } from '@/shared/ui/display/Card/Card';
import { useProfile } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './PlanWidget.module.css';

interface ProfilePlan {
    planName?: string;
    planBilling?: string;
    planNextCharge?: string;
}

export function PlanWidget() {
    const { data: profile, isLoading } = useProfile();
    const { lang } = useParams();

    const planName = profile?.planName || 'Básico';
    const planBilling = profile?.planBilling || 'mensual';
    const planNextCharge = profile?.planNextCharge || 'N/A';

    return (
        <Card noPadding>
            <div className={`${dashboardStyles.widgetHeader} ${styles.widgetHeaderPadding}`}>
                <h3 className={dashboardStyles.widgetTitle}>Plan de Facturación</h3>
                <Link href={`/${lang}/facturacion`} className={dashboardStyles.widgetLink}>Facturación</Link>
            </div>
            {isLoading ? (
                <div className={dashboardStyles.emptyContainer}>
                    Cargando plan...
                </div>
            ) : (
                <div className={styles.container}>
                    <div className={styles.planCard}>
                        <div className={styles.planBadge}>Plan {planName}</div>
                        <div className={styles.planInfo}>
                            <span className={styles.planLabel}>Facturación</span>
                            <span className={styles.planValue}>Ciclo {planBilling}</span>
                        </div>
                        {planName !== 'Básico' && (
                            <div className={styles.planInfo}>
                                <span className={styles.planLabel}>Próximo cargo</span>
                                <span className={styles.planValue}>{planNextCharge}</span>
                            </div>
                        )}
                    </div>
                    
                    <div className={styles.actionBlock}>
                        {planName !== 'Pro' ? (
                            <Link href={`/${lang}/mejorar-plan`} className={styles.ctaButton}>
                                👑 Mejorar o Cambiar Plan
                            </Link>
                        ) : (
                            <Link href={`/${lang}/facturacion`} className={styles.ctaButton}>
                                ⚙️ Gestionar suscripción
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </Card>
    );
}
