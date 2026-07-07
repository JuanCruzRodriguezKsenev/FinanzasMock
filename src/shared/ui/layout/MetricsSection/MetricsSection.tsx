"use client";

import React from 'react';
import styles from './MetricsSection.module.css';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { Sparkline } from '@/shared/ui/display/Sparkline/Sparkline';
import { useMetricsVisibility, MetricsVisibilityContext } from './MetricsVisibilityContext';

export interface HeroProps {
    label: string;
    value?: string | number;
    valueLabel?: string;
    secondValue?: string | number;
    secondValueLabel?: string;
    progressBar?: React.ReactNode;
    progressLabel?: string;
    trend?: {
        value: string;
        isPositive: boolean;
        label?: string;
    };
    sparklineData?: number[];
    lang?: string;
    isInverted?: boolean;
    icon?: React.ReactNode;
    isMuted?: boolean;
}

interface MetricsSectionProps {
    hero?: HeroProps;
    heroComponent?: React.ReactNode; // New optional prop
    isLoading?: boolean;
    skeletonCount?: number;
    allowVisibilityToggle?: boolean;
    children: React.ReactNode;
}

export function MetricsSection({
    hero,
    heroComponent,
    isLoading = false,
    skeletonCount = 4,
    allowVisibilityToggle = false,
    children
}: MetricsSectionProps) {
    const globalVisibility = useMetricsVisibility();

    const contextValue = {
        isContentVisible: allowVisibilityToggle ? globalVisibility.isContentVisible : true,
        toggleVisibility: globalVisibility.toggleVisibility
    };

    const content = heroComponent ? (
        <div className={styles.heroLayout}>
            {heroComponent}
            <div className={styles.cardsGrid}>
                {isLoading
                    ? Array.from({ length: skeletonCount }).map((_, i) => (
                          <MetricCard key={i} isLoading={true} />
                      ))
                    : children}
            </div>
        </div>
    ) : hero ? (
        <div className={styles.heroLayout}>
            <MetricCard
                variant="hero"
                title={hero.label}
                value={hero.value}
                trend={hero.trend}
                sparkline={
                    hero.sparklineData && hero.sparklineData.length > 0 ? (
                        <Sparkline data={hero.sparklineData} color="rgba(255, 255, 255, 0.8)" height="100%" lang={hero.lang} isInverted={hero.isInverted} />
                    ) : undefined
                }
                icon={hero.icon}
                isLoading={isLoading}
                hasVisibilityToggle={allowVisibilityToggle}
                valueLabel={hero.valueLabel}
                secondValue={hero.secondValue}
                secondValueLabel={hero.secondValueLabel}
                progressBar={hero.progressBar}
                progressLabel={hero.progressLabel}
                isMuted={hero.isMuted}
            />
            <div className={styles.cardsGrid}>
                {isLoading
                    ? Array.from({ length: skeletonCount }).map((_, i) => (
                          <MetricCard key={i} isLoading={true} />
                      ))
                    : children}
            </div>
        </div>
    ) : (
        <div className={styles.simpleGrid}>
            {isLoading
                ? Array.from({ length: skeletonCount }).map((_, i) => (
                      <MetricCard key={i} isLoading={true} />
                  ))
                : children}
        </div>
    );

    return (
        <MetricsVisibilityContext.Provider value={contextValue}>
            {content}
        </MetricsVisibilityContext.Provider>
    );
}
