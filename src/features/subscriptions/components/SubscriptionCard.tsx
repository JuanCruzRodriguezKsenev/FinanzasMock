'use client'

import type { SubscriptionWithStats } from '../types'
import { SubscriptionIcon } from './SubscriptionIcon'
import { SubscriptionBadge } from './SubscriptionBadge'
import { getLogoConfig } from '../utils/logoMap'
import styles from './SubscriptionCard.module.css'

interface SubscriptionCardProps {
  subscription: SubscriptionWithStats
  size: 'large' | 'medium' | 'small' | 'tiny' | 'micro'
  animationDelay?: number
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
}

export function SubscriptionCard({
  subscription,
  size = 'medium',
  animationDelay = 0,
  onEdit,
  onDelete,
}: SubscriptionCardProps) {
  // ✅ [rerender-use-ref-transient-values] Eliminado useState(hovered).
  // Los botones de acción ahora se renderizan siempre en el DOM
  // y se muestran/ocultan con CSS (.card:hover .actionGroup),
  // eliminando 12+ re-renders por hover en el treemap.
  const config = getLogoConfig(subscription.logoKey)

  const yearlyLabel = `~$${subscription.yearlyPrice.toFixed(0)}/yr`
  const monthlyLabel = `$${subscription.monthlyPrice.toFixed(2)}`

  return (
    <div
      className={`${styles.card} brand-adaptive-surface`}
      data-size={size}
      data-brand={subscription.logoKey.toLowerCase()}
      style={{
        animationDelay: `${animationDelay}ms`,
        '--user-brand-color': subscription.color,
      } as React.CSSProperties}
    >
      {/* Cabecera */}
      <div className={styles.cardHeader}>
        <div className={styles.iconWrapper}>
          <SubscriptionIcon logoKey={subscription.logoKey} />
        </div>
        <div className={styles.badgeWrapper}>
          <SubscriptionBadge
            percent={subscription.percentOfTotal}
            textColor={config.textColor}
          />
        </div>
      </div>

      {/* Cuerpo */}
      <div className={styles.cardBody}>
        <p className={styles.serviceName}>{subscription.name}</p>
        <p className={styles.priceLabel}>{monthlyLabel}</p>
        <p className={styles.yearlyLabel}>{yearlyLabel}</p>
      </div>

      {/* ✅ [rendering-conditional-render] Siempre en DOM, visible via CSS hover.
           Solo se renderiza si hay handlers — evita nodos vacíos inútiles. */}
      {(onEdit || onDelete) ? (
        <div className={styles.actionGroup}>
          {onEdit ? (
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(subscription.id) }}
              className={styles.actionButton}
              title="Editar"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
          ) : null}
          {onDelete ? (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(subscription.id) }}
              className={`${styles.actionButton} ${styles.deleteButton}`}
              title="Eliminar"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14H6L5 6"/>
                <path d="M10 11v6M14 11v6"/>
              </svg>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}