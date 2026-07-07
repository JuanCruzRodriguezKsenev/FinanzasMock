import styles from './SubscriptionCard.module.css'

interface SubscriptionBadgeProps {
  percent: number
  textColor?: string
}

export function SubscriptionBadge({ percent, textColor = '#6B7280' }: SubscriptionBadgeProps) {
  return (
    <span
      className={styles.badge}
      style={{ color: textColor }}
    >
      {percent}%
    </span>
  )
}