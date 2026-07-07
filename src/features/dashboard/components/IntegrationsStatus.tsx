"use client";

import React from 'react';
import Link from 'next/link';
import { Card } from '@/shared/ui/display/Card/Card';
import { ListItem } from '@/shared/ui/display/ListItem/ListItem';
import { useIntegrations } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './IntegrationsStatus.module.css';

interface Integration {
    id: string;
    name: string;
    type: string;
    connected: boolean;
    lastSync: string | null;
    logoBg: string;
}

export function IntegrationsStatus() {
    const { data: integrations = [], isLoading } = useIntegrations();

    const connectedCount = integrations.filter(i => i.connected).length;

    // Helper for rendering initials or small icon text
    function getInitials(name: string) {
        return name.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase();
    }

    return (
        <Card noPadding>
            <div className={`${dashboardStyles.widgetHeader} ${styles.widgetHeaderPadding}`}>
                <h3 className={dashboardStyles.widgetTitle}>Conexiones bancarias</h3>
                <Link href="/es/integraciones" className={dashboardStyles.widgetLink}>Ver conexiones</Link>
            </div>
            {isLoading ? (
                <div className={dashboardStyles.emptyContainer}>
                    Cargando conexiones...
                </div>
            ) : integrations.length === 0 ? (
                <div className={dashboardStyles.emptyContainer}>
                    No tienes servicios bancarios registrados.
                </div>
            ) : (
                <div className={styles.container}>
                    <div className={styles.syncBlock}>
                        <span className={styles.syncLabel}>Bancos vinculados</span>
                        <h4 className={styles.syncAmount}>
                            {connectedCount} <span className={styles.syncDivider}>/</span> {integrations.length}
                        </h4>
                    </div>
                    <div className={styles.bankList}>
                        {integrations.slice(0, 3).map((item) => {
                            return (
                                <ListItem
                                    key={item.id}
                                    icon={
                                        <span className={styles.bankInitials}>
                                            {getInitials(item.name)}
                                        </span>
                                    }
                                    iconBg={item.logoBg || 'var(--border-card)'}
                                    iconColor="white"
                                    title={item.name}
                                    subtitle={item.connected ? `Sincronizado: ${item.lastSync || 'Reciente'}` : 'Vínculo inactivo'}
                                    rightContent={
                                        <span 
                                            className={`${styles.statusBadge} ${item.connected ? styles.statusConnected : styles.statusDisconnected}`}
                                        >
                                            {item.connected ? 'Activo' : 'Inactivo'}
                                        </span>
                                    }
                                    className={styles.bankItem}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </Card>
    );
}
