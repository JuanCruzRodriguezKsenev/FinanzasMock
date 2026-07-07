import React from "react";
import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div className={styles.container}>
      {/* Header Skeleton */}
      <div className={styles.header}>
        <div className={`${styles.title} ${styles.pulse}`} />
        <div className={`${styles.subtitle} ${styles.pulse}`} />
      </div>

      {/* Metrics Section Skeleton */}
      <div className={styles.metricsGrid}>
        {/* Hero Card Skeleton */}
        <div className={styles.metricCardHero}>
          <div className={styles.cardLeft}>
            <div className={`${styles.cardTitle} ${styles.pulse}`} />
            <div className={`${styles.cardValue} ${styles.pulse}`} />
            <div className={`${styles.cardTrend} ${styles.pulse}`} />
          </div>
          <div className={styles.cardRight}>
            <div className={`${styles.cardIcon} ${styles.pulse}`} />
            <div className={`${styles.cardSparkline} ${styles.pulse}`} />
          </div>
        </div>

        {/* Small Card 1 */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <div className={`${styles.cardTitle} ${styles.pulse}`} />
            <div className={`${styles.cardIcon} ${styles.pulse}`} />
          </div>
          <div className={`${styles.cardValue} ${styles.pulse}`} />
          <div className={`${styles.cardTrend} ${styles.pulse}`} />
        </div>

        {/* Small Card 2 */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <div className={`${styles.cardTitle} ${styles.pulse}`} />
            <div className={`${styles.cardIcon} ${styles.pulse}`} />
          </div>
          <div className={`${styles.cardValue} ${styles.pulse}`} />
          <div className={`${styles.cardTrend} ${styles.pulse}`} />
        </div>

        {/* Small Card 3 */}
        <div className={styles.metricCard}>
          <div className={styles.cardHeader}>
            <div className={`${styles.cardTitle} ${styles.pulse}`} />
            <div className={`${styles.cardIcon} ${styles.pulse}`} />
          </div>
          <div className={`${styles.cardValue} ${styles.pulse}`} />
          <div className={`${styles.cardTrend} ${styles.pulse}`} />
        </div>
      </div>

      {/* Dashboard Widgets Layout Skeleton */}
      <div className={styles.layout}>
        {/* Large Widget (e.g. Cashflow chart) */}
        <div className={`${styles.widget} ${styles.widgetLarge}`}>
          <div className={styles.widgetHeader}>
            <div className={`${styles.widgetTitle} ${styles.pulse}`} />
            <div className={`${styles.widgetAction} ${styles.pulse}`} />
          </div>
          <div className={`${styles.widgetBody} ${styles.pulse}`} />
        </div>

        {/* Small Widget 1 (e.g. Budgets summary) */}
        <div className={`${styles.widget} ${styles.widgetSmall}`}>
          <div className={styles.widgetHeader}>
            <div className={`${styles.widgetTitle} ${styles.pulse}`} />
            <div className={`${styles.widgetAction} ${styles.pulse}`} />
          </div>
          <div className={`${styles.widgetBody} ${styles.pulse}`} />
        </div>

        {/* Small Widget 2 (e.g. Goals summary) */}
        <div className={`${styles.widget} ${styles.widgetSmall}`}>
          <div className={styles.widgetHeader}>
            <div className={`${styles.widgetTitle} ${styles.pulse}`} />
            <div className={`${styles.widgetAction} ${styles.pulse}`} />
          </div>
          <div className={`${styles.widgetBody} ${styles.pulse}`} />
        </div>
      </div>
    </div>
  );
}
