'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { SubscriptionCard } from '@/features/subscriptions/components/SubscriptionCard'
import type { SubscriptionWithStats } from '@/features/subscriptions/types'
import styles from './SubscriptionCardSandbox.module.css'

const MOCK_SUBSCRIPTIONS: Record<string, SubscriptionWithStats> = {
  netflix: {
    id: 'sub-netflix',
    name: 'Netflix',
    price: 17.99,
    monthlyPrice: 17.99,
    yearlyPrice: 215.88,
    color: '#FFE4E6',
    logoKey: 'netflix',
    percentOfTotal: 25.4,
    billingCycle: 'monthly',
    userId: 'usr_sandbox',
    category: 'entertainment',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  spotify: {
    id: 'sub-spotify',
    name: 'Spotify',
    price: 11.99,
    monthlyPrice: 11.99,
    yearlyPrice: 143.88,
    color: '#DCFCE7',
    logoKey: 'spotify',
    percentOfTotal: 16.9,
    billingCycle: 'monthly',
    userId: 'usr_sandbox',
    category: 'entertainment',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  chatgpt: {
    id: 'sub-chatgpt',
    name: 'ChatGPT Plus',
    price: 20.00,
    monthlyPrice: 20.00,
    yearlyPrice: 240.00,
    color: '#D1FAE5',
    logoKey: 'chatgpt',
    percentOfTotal: 28.2,
    billingCycle: 'monthly',
    userId: 'usr_sandbox',
    category: 'productivity',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  youtube: {
    id: 'sub-youtube',
    name: 'YouTube Premium',
    price: 13.99,
    monthlyPrice: 13.99,
    yearlyPrice: 167.88,
    color: '#FEF9C3',
    logoKey: 'youtube',
    percentOfTotal: 19.7,
    billingCycle: 'monthly',
    userId: 'usr_sandbox',
    category: 'entertainment',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  amazon: {
    id: 'sub-amazon',
    name: 'Amazon Prime',
    price: 14.99,
    monthlyPrice: 14.99,
    yearlyPrice: 179.88,
    color: '#FEF3C7',
    logoKey: 'amazon',
    percentOfTotal: 21.1,
    billingCycle: 'monthly',
    userId: 'usr_sandbox',
    category: 'entertainment',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  notion: {
    id: 'sub-notion',
    name: 'Notion',
    price: 8.00,
    monthlyPrice: 8.00,
    yearlyPrice: 96.00,
    color: '#F3F4F6',
    logoKey: 'notion',
    percentOfTotal: 11.3,
    billingCycle: 'monthly',
    userId: 'usr_sandbox',
    category: 'productivity',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  figma: {
    id: 'sub-figma',
    name: 'Figma',
    price: 15.00,
    monthlyPrice: 15.00,
    yearlyPrice: 180.00,
    color: '#FDE8D8',
    logoKey: 'figma',
    percentOfTotal: 21.1,
    billingCycle: 'monthly',
    userId: 'usr_sandbox',
    category: 'design',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  disney: {
    id: 'sub-disney',
    name: 'Disney+',
    price: 15.99,
    monthlyPrice: 15.99,
    yearlyPrice: 191.88,
    color: '#DBEAFE',
    logoKey: 'disney',
    percentOfTotal: 22.5,
    billingCycle: 'monthly',
    userId: 'usr_sandbox',
    category: 'entertainment',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  apple: {
    id: 'sub-apple',
    name: 'iCloud+',
    price: 2.99,
    monthlyPrice: 2.99,
    yearlyPrice: 35.88,
    color: '#F9FAFB',
    logoKey: 'apple',
    percentOfTotal: 4.2,
    billingCycle: 'monthly',
    userId: 'usr_sandbox',
    category: 'storage',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
}

export function SubscriptionCardSandbox() {
  const [selectedKey, setSelectedKey] = useState<string>('netflix')
  const [mode, setMode] = useState<'auto' | 'manual'>('auto')
  const [manualSize, setManualSize] = useState<'large' | 'medium' | 'small' | 'tiny' | 'micro'>('medium')
  
  const boxRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState({ width: 250, height: 180 })

  useEffect(() => {
    const element = boxRef.current
    if (!element) return

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return
      const { width, height } = entries[0].contentRect
      setDimensions({
        width: Math.round(width),
        height: Math.round(height),
      })
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const selectedSub = useMemo(() => {
    return MOCK_SUBSCRIPTIONS[selectedKey]
  }, [selectedKey])

  // Reglas de tamaño automático basadas en dimensiones en píxeles
  const autoSize = useMemo(() => {
    const { width: w, height: h } = dimensions
    if (w >= 220 && h >= 140) return 'large'
    if (w >= 140 && h >= 90) return 'medium'
    if (w >= 90 && h >= 60) return 'small'
    if (w >= 65 && h >= 45) return 'tiny'
    return 'micro'
  }, [dimensions])

  const activeSize = mode === 'auto' ? autoSize : manualSize

  return (
    <div className={styles.container}>
      {/* Panel de Controles */}
      <div className={styles.controls}>
        <div className={styles.controlRow}>
          {/* Selección de Servicio */}
          <div className={styles.controlField}>
            <span className={styles.label}>Servicio</span>
            <select
              value={selectedKey}
              onChange={(e) => setSelectedKey(e.target.value)}
              className={styles.select}
            >
              {Object.keys(MOCK_SUBSCRIPTIONS).map((key) => (
                <option key={key} value={key}>
                  {MOCK_SUBSCRIPTIONS[key].name}
                </option>
              ))}
            </select>
          </div>

          {/* Selección de Modo de Tamaño */}
          <div className={styles.controlField}>
            <span className={styles.label}>Cálculo de Tamaño</span>
            <div className={styles.toggleGroup}>
              <button
                type="button"
                onClick={() => setMode('auto')}
                className={`${styles.toggleBtn} ${mode === 'auto' ? styles.toggleBtnActive : ''}`}
              >
                Auto (Dimensión)
              </button>
              <button
                type="button"
                onClick={() => setMode('manual')}
                className={`${styles.toggleBtn} ${mode === 'manual' ? styles.toggleBtnActive : ''}`}
              >
                Manual (Forzado)
              </button>
            </div>
          </div>

          {/* Forzar Tamaño Manual */}
          {mode === 'manual' && (
            <div className={styles.controlField}>
              <span className={styles.label}>Tamaño Forzado</span>
              <select
                value={manualSize}
                onChange={(e) => setManualSize(e.target.value as typeof manualSize)}
                className={styles.select}
              >
                <option value="large">Large</option>
                <option value="medium">Medium</option>
                <option value="small">Small</option>
                <option value="tiny">Tiny</option>
                <option value="micro">Micro</option>
              </select>
            </div>
          )}

          {/* Indicador de Información en Tiempo Real */}
          <div className={styles.infoBadge}>
            <div className={styles.infoItem}>
              <span>Resolución:</span>
              <span className={styles.infoValue}>
                {dimensions.width}px × {dimensions.height}px
              </span>
            </div>
            <div className={styles.infoItem}>
              <span>Tamaño Activo:</span>
              <span className={styles.infoValue} style={{ textTransform: 'uppercase' }}>
                {activeSize}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Área de Juego (Playground) */}
      <div className={styles.playground}>
        <div
          ref={boxRef}
          className={styles.resizableBox}
          style={{
            width: '250px',
            height: '180px',
          }}
        >
          <SubscriptionCard
            subscription={selectedSub}
            size={activeSize}
          />
          <div className={styles.resizeIndicator} />
        </div>
      </div>
    </div>
  )
}
