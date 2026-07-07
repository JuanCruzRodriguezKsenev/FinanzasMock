'use client'

import { useState } from 'react'
import { SWRProvider } from '@/shared/providers/SWRProvider'
import { InteractiveDashboard } from '@/features/dashboard/components/customizable/InteractiveDashboard'
import { SubscriptionCardSandbox } from './SubscriptionCardSandbox'
import styles from './Sandbox.module.css'

interface SandboxWrapperProps {
  fallback: Record<string, unknown>
  lang: string
}

export function SandboxWrapper({ fallback, lang }: SandboxWrapperProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'subscription'>('subscription')

  return (
    <div style={{ marginTop: '1.5rem' }}>
      {/* Selector de Pestañas */}
      <div className={styles.tabsHeader}>
        <button
          type="button"
          onClick={() => setActiveTab('subscription')}
          className={`${styles.tabButton} ${activeTab === 'subscription' ? styles.tabButtonActive : ''}`}
        >
          {lang === 'en' ? 'Subscription Card' : 'Tarjeta de Suscripción'}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className={`${styles.tabButton} ${activeTab === 'dashboard' ? styles.tabButtonActive : ''}`}
        >
          {lang === 'en' ? 'Interactive Dashboard' : 'Dashboard Personalizable'}
        </button>
      </div>

      {/* Contenido de la Pestaña Activa */}
      {activeTab === 'dashboard' ? (
        <SWRProvider fallback={fallback}>
          <InteractiveDashboard />
        </SWRProvider>
      ) : (
        <SubscriptionCardSandbox />
      )}
    </div>
  )
}
