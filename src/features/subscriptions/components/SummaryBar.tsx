import styles from './SummaryBar.module.css'

interface SummaryBarProps {
  totalMonthly: number
  totalYearly: number
}

export function SummaryBar({ totalMonthly, totalYearly }: SummaryBarProps) {
  function fmt(n: number) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
  }

  return (
    <div className={styles.summaryBar}>
      <div className={styles.leftSection}>
        <p className={styles.label}>
          Total / Month
        </p>
        <p className={styles.totalPrice}>
          {fmt(totalMonthly)}
        </p>
      </div>
      <div className={styles.rightSection}>
        <p className={`${styles.label} ${styles.yearlyLabel}`}>
          Yearly Projection
        </p>
        <p className={styles.yearlyPrice}>
          {fmt(totalYearly)}
        </p>
      </div>
    </div>
  )
}