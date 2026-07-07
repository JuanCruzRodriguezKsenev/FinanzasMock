"use client";

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Card } from '@/shared/ui/display/Card/Card';
import { GlowProgressBar } from '@/shared/ui/display/GlowProgressBar/GlowProgressBar';
import { BudgetDonutRing } from '@/shared/ui/display/BudgetDonutRing/BudgetDonutRing';
import { getCategoryIconInfo } from '@/shared/utils/categoryIcons';
import { formatCurrency } from '@/shared/utils/format';
import { useBudgets } from '@/shared/lib/swr';
import dashboardStyles from './Dashboard.module.css';
import styles from './BudgetSummary.module.css';

function LargeIconSvg() {
    return (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="18" rx="1" />
            <line x1="14" y1="5" x2="21" y2="5" />
            <line x1="14" y1="12" x2="21" y2="12" />
            <line x1="14" y1="19" x2="21" y2="19" />
        </svg>
    );
}

function SmallIconSvg() {
    return (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <line x1="14" y1="6" x2="21" y2="6" />
            <line x1="3" y1="13" x2="21" y2="13" />
            <line x1="3" y1="19" x2="21" y2="19" />
        </svg>
    );
}

function HybridIconSvg() {
    return (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="5" height="5" rx="0.5" />
            <rect x="14" y="11" width="7" height="10" rx="1" />
            <path d="M10 5h11M3 13h9" />
        </svg>
    );
}

const EMPTY_BUDGETS: any[] = [];

// Formateador compacto para simplificar cifras en la dona (ej: 12.3k)
function formatCompact(val: number) {
    if (val >= 1000) {
        return `${(val / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    }
    return val.toString();
}

function WarningIcon() {
    return (
        <svg className={styles.warningIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    );
}

interface BudgetSummaryProps {
    id?: string;
    variant?: 'donut_integrated' | 'linear_pure' | 'donut_multicategory';
    linecap?: 'round' | 'mixed' | 'flat';
    customUsedPct?: number;
    iconSizeProp?: 'large' | 'small' | 'hybrid';
}

export function BudgetSummary({
    id,
    variant: variantProp = 'donut_integrated',
    linecap: linecapProp = 'round',
    customUsedPct,
    iconSizeProp
}: BudgetSummaryProps) {
    const params = useParams();
    const router = useRouter();
    const lang = (params?.lang as string) || 'es';

    function handleRowClick(categoryLabel: string) {
        router.push(`/${lang}/transacciones?category=${encodeURIComponent(categoryLabel)}`);
    }

    const { data, isLoading, error, mutate } = useBudgets();

    const [variant, setVariant] = useState(variantProp);
    const [linecap, setLinecap] = useState(linecapProp);
    const [iconSize, setIconSize] = useState<'large' | 'small' | 'hybrid'>(iconSizeProp || 'large');
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [isContainerNarrow, setIsContainerNarrow] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined' || !containerRef.current) return;
        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setIsContainerNarrow(entry.contentRect.width < 450);
            }
        });
        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, []);

    // Load settings from localStorage when ID is present
    useEffect(() => {
        if (!id) return;
        try {
            const savedStr = localStorage.getItem(`widget_settings_${id}`);
            if (savedStr) {
                const parsed = JSON.parse(savedStr);
                if (parsed.variant) setVariant(parsed.variant);
                if (parsed.linecap) setLinecap(parsed.linecap);
                if (parsed.iconSize) setIconSize(parsed.iconSize);
            }
        } catch (e) {
            console.error("Error loading widget settings", e);
        }
    }, [id]);

    // React to prop changes (for catalog preview simulations)
    useEffect(() => {
        if (!id) {
            setVariant(variantProp);
        }
    }, [variantProp, id]);

    useEffect(() => {
        if (!id) {
            setLinecap(linecapProp);
        }
    }, [linecapProp, id]);

    useEffect(() => {
        if (!id && iconSizeProp) {
            setIconSize(iconSizeProp);
        }
    }, [iconSizeProp, id]);

    const isSmallIcon = iconSize === 'small' || (iconSize === 'hybrid' && isContainerNarrow);
    
    // Criterio de Ordenación: Límite Descendente (Exclusivo para dona multicategoría)
    const budgetItems = useMemo(() => {
        const rawItems = data || EMPTY_BUDGETS;
        const processedItems = rawItems.map(item => {
            if (customUsedPct !== undefined) {
                return {
                    ...item,
                    used: item.limit * (customUsedPct / 100)
                };
            }
            return item;
        });

        if (variant === 'donut_multicategory') {
            return [...processedItems]
                .filter(item => item.limit > 0)
                .sort((a, b) => b.limit - a.limit);
        }
        return processedItems;
    }, [data, variant, customUsedPct]);

    // Calcular si al menos una categoría está excedida
    const hasAnyOverBudget = useMemo(() => {
        return budgetItems.some(item => item.limit > 0 && item.used > item.limit);
    }, [budgetItems]);

    // Estado de hover para dona multicategoría
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    // Totales agregados
    const { totalUsed, totalLimit } = useMemo(() => {
        return budgetItems.reduce((acc, item) => {
            acc.totalUsed += item.used;
            acc.totalLimit += item.limit;
            return acc;
        }, { totalUsed: 0, totalLimit: 0 });
    }, [budgetItems]);

    const overallPct = totalLimit > 0 ? Math.round((totalUsed / totalLimit) * 100) : 0;

    // Dimensiones de cálculo del SVG de la dona multicategoría
    const size = 180;
    const strokeWidth = 10;
    const radius = 70; // Margen de seguridad para evitar cortes
    const circumference = 2 * Math.PI * radius;
    const gap = 4; // Separación visual

    // Segmentos circulares para la dona multicategoría
    const segments = useMemo(() => {
        if (variant !== 'donut_multicategory') return [];
        let accumulated = 0;
        return budgetItems.map((item) => {
            const share = item.limit / totalLimit;
            const arcLength = share * circumference;

            // En 'round' restamos strokeWidth para acomodar las puntas redondeadas sin que se superpongan
            const widthOffset = linecap === 'round' ? strokeWidth : 0;
            const usableLength = Math.max(0, arcLength - gap - widthOffset);
            
            const progress = Math.min(1.0, item.used / item.limit);
            const fillLength = progress * usableLength;
            
            // En 'round' movemos el inicio del trazo media punta adelante para centrar el trazo visual
            const startOffset = linecap === 'round' ? accumulated + strokeWidth / 2 : accumulated;
            
            // Guardamos el startOffset base sin el shift de round para cálculos o hitboxes
            const baseStartOffset = accumulated;

            accumulated += arcLength;

            const isOver = item.used > item.limit;
            const color = isOver ? 'var(--color-danger)' : item.color;
            const iconInfo = getCategoryIconInfo(item.label);

            const pct = Math.round((item.used / item.limit) * 100);

            return {
                id: item.id,
                label: item.label,
                used: item.used,
                limit: item.limit,
                pct,
                color,
                usableLength,
                fillLength,
                startOffset,
                baseStartOffset,
                iconInfo
            };
        });
    }, [budgetItems, totalLimit, circumference, variant, linecap]);

    const activeSegment = useMemo(() => {
        if (!hoveredId) return null;
        return segments.find(s => s.id === hoveredId) || null;
    }, [hoveredId, segments]);

    const dynamicMonthName = useMemo(() => {
        const date = new Date();
        return date.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', { month: 'long' });
    }, [lang]);

    const titleText = useMemo(() => {
        if (variant === 'donut_multicategory') {
            return lang === 'es' ? 'Presupuesto' : 'Budget';
        }
        return lang === 'es'
            ? `Presupuesto ${dynamicMonthName}`
            : `Budget for ${dynamicMonthName}`;
    }, [lang, dynamicMonthName, variant]);

    // exact formatted string versions for the integrated donut (Variant 2)
    const integratedAmountStr = formatCurrency(totalUsed, 0);
    const integratedLimitStr = `${lang === 'es' ? 'de' : 'of'} ${formatCurrency(totalLimit, 0)}`;
    const integratedMaxLen = Math.max(integratedAmountStr.length, integratedLimitStr.length);
    let integratedScale = 1.0;
    if (integratedMaxLen > 13) integratedScale = 0.62;
    else if (integratedMaxLen > 10) integratedScale = 0.72;
    else if (integratedMaxLen > 7) integratedScale = 0.85;

    // exact formatted string versions for the multicategory donut (Variant 5)
    // 1) when activeSegment is active (hovered)
    const multiHoverStr = activeSegment ? `${formatCurrency(activeSegment.used, 0)} / ${formatCurrency(activeSegment.limit, 0)}` : '';
    let multiHoverScale = 1.0;
    if (multiHoverStr.length > 25) multiHoverScale = 0.52;
    else if (multiHoverStr.length > 20) multiHoverScale = 0.62;
    else if (multiHoverStr.length > 15) multiHoverScale = 0.78;

    // 2) when activeSegment is NOT active (default total display)
    const multiAmountStr = formatCurrency(totalUsed, 0);
    const multiLimitStr = `${lang === 'es' ? 'de' : 'of'} ${formatCurrency(totalLimit, 0)}`;
    const multiMaxLen = Math.max(multiAmountStr.length, multiLimitStr.length);
    let multiScale = 1.0;
    if (multiMaxLen > 13) multiScale = 0.62;
    else if (multiMaxLen > 10) multiScale = 0.72;
    else if (multiMaxLen > 7) multiScale = 0.85;

    return (
        <div className={styles.containerContext} ref={containerRef}>
            <Card>
                <div className={dashboardStyles.widgetHeader}>
                    <h3 className={dashboardStyles.widgetTitle}>{titleText}</h3>
                    <div className={styles.headerControls}>
                        <Link href={`/${lang}/presupuestos`} className={dashboardStyles.widgetLink}>
                            {lang === 'es' ? 'Ver detalles' : 'View details'}
                        </Link>
                    </div>
                </div>

                {error && (
                    <div className={styles.errorState}>
                        <p>{lang === 'es' ? 'Error al cargar presupuestos.' : 'Error loading budgets.'}</p>
                        <button onClick={() => mutate()} className={styles.retryBtn}>
                            {lang === 'es' ? 'Reintentar' : 'Retry'}
                        </button>
                    </div>
                )}

                {isLoading && !error && (
                    <div className={styles.loadingState}>
                        {lang === 'es' ? 'Cargando presupuestos...' : 'Loading budgets...'}
                    </div>
                )}

                {!isLoading && !error && (
                    <div 
                        className={`
                            ${styles.budgetContent} 
                            ${variant === 'donut_integrated' ? styles.option2 : ''} 
                            ${variant === 'linear_pure' ? styles.option3 : ''} 
                            ${variant === 'donut_multicategory' ? styles.option5 : ''}
                            ${isSmallIcon ? styles.isSmallIconMode : styles.isLargeIconMode}
                        `}
                    >
                        {/* CASO 1: Dona Multicategoría */}
                        {variant === 'donut_multicategory' && (
                            <div className={styles.multiDonutContainer}>
                                <div className={styles.donutSvgWrapper}>
                                    <svg className={styles.multiDonutSvg} viewBox={`0 0 ${size} ${size}`}>
                                        <defs>
                                            <filter id="donutGlow" x="-20%" y="-20%" width="140%" height="140%">
                                                <feGaussianBlur stdDeviation="3" result="blur" />
                                                <feComposite in="SourceGraphic" in2="blur" operator="over" />
                                            </filter>
                                            {/* ClipPaths para la variante Mixed */}
                                            {linecap === 'mixed' && segments.map((seg) => {
                                                const cx = size / 2;
                                                const cy = size / 2;
                                                const rOut = radius + 20;
                                                const alpha = seg.baseStartOffset / radius;
                                                const beta = (seg.baseStartOffset + seg.usableLength) / radius;
                                                const x1 = cx + rOut * Math.cos(alpha);
                                                const y1 = cy + rOut * Math.sin(alpha);
                                                const x2 = cx + rOut * Math.cos(beta);
                                                const y2 = cy + rOut * Math.sin(beta);
                                                const largeArcFlag = (beta - alpha) > Math.PI ? 1 : 0;
                                                const pathData = `M ${cx} ${cy} L ${x1} ${y1} A ${rOut} ${rOut} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
                                                return (
                                                    <clipPath id={`clip-${seg.id}`} key={seg.id}>
                                                        <path d={pathData} />
                                                    </clipPath>
                                                );
                                            })}
                                        </defs>
                                        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
                                            {segments.map((seg) => {
                                                const isHovered = hoveredId === seg.id;
                                                const isAnyHovered = hoveredId !== null;
                                                // Si no se ha gastado nada, el progreso no se dibuja (opacidad 0) para evitar que 'round' dibuje un círculo huérfano
                                                const progressOpacity = seg.used === 0 ? 0 : (isAnyHovered ? (isHovered ? 1.0 : 0.25) : 0.85);
                                                const trackOpacity = isHovered ? 0.25 : 0.1;
                                                const strokeW = isHovered ? strokeWidth + 3 : strokeWidth;

                                                const trackCap = linecap === 'round' ? 'round' : 'butt';
                                                const progressCap = linecap === 'round' ? 'round' : (linecap === 'mixed' ? 'round' : 'butt');
                                                const offset = seg.startOffset;

                                                return (
                                                    <g 
                                                        key={seg.id}
                                                        onMouseEnter={() => setHoveredId(seg.id)}
                                                        onMouseLeave={() => setHoveredId(null)}
                                                        className={styles.donutSegmentHitbox}
                                                    >
                                                        {/* Hitbox invisible y ancha */}
                                                        <circle
                                                            cx={size / 2}
                                                            cy={size / 2}
                                                            r={radius}
                                                            fill="none"
                                                            stroke="transparent"
                                                            strokeWidth={26}
                                                            strokeDasharray={`${seg.usableLength} ${circumference}`}
                                                            strokeDashoffset={-offset}
                                                            strokeLinecap={trackCap}
                                                            clipPath={linecap === 'mixed' ? `url(#clip-${seg.id})` : undefined}
                                                        />
                                                        {/* Track de fondo del segmento */}
                                                        <circle
                                                            cx={size / 2}
                                                            cy={size / 2}
                                                            r={radius}
                                                            fill="none"
                                                            stroke={seg.color}
                                                            strokeWidth={strokeW}
                                                            strokeOpacity={trackOpacity}
                                                            strokeDasharray={`${seg.usableLength} ${circumference}`}
                                                            strokeDashoffset={-offset}
                                                            strokeLinecap={trackCap}
                                                            clipPath={linecap === 'mixed' ? `url(#clip-${seg.id})` : undefined}
                                                            className={styles.donutSegmentCircle}
                                                        />
                                                        {/* Relleno de progreso consumido */}
                                                        <circle
                                                            cx={size / 2}
                                                            cy={size / 2}
                                                            r={radius}
                                                            fill="none"
                                                            stroke={seg.color}
                                                            strokeWidth={strokeW}
                                                            strokeOpacity={progressOpacity}
                                                            strokeDasharray={`${seg.fillLength} ${circumference}`}
                                                            strokeDashoffset={-offset}
                                                            strokeLinecap={progressCap}
                                                            clipPath={linecap === 'mixed' ? `url(#clip-${seg.id})` : undefined}
                                                            filter={isHovered ? 'url(#donutGlow)' : undefined}
                                                            className={styles.donutSegmentCircle}
                                                        />
                                                    </g>
                                                );
                                            })}
                                        </g>
                                    </svg>

                                    <div className={styles.multiCenterOverlay}>
                                        {activeSegment ? (
                                            <>
                                                <span className={styles.multiCenterIcon}>
                                                    {activeSegment.iconInfo.icon}
                                                </span>
                                                <span className={styles.multiCenterName}>
                                                    {activeSegment.label}
                                                </span>
                                                <div className={styles.pctWrapper}>
                                                    {activeSegment.pct > 100 && <WarningIcon />}
                                                    <span className={styles.multiCenterPct} style={{ color: activeSegment.color }}>
                                                        {activeSegment.pct}%
                                                    </span>
                                                </div>
                                                <span 
                                                    className={styles.multiCenterAmount}
                                                    style={{ fontSize: `calc(var(--multi-amount-fs) * ${multiHoverScale})` }}
                                                >
                                                    {formatCurrency(activeSegment.used, 0)} / {formatCurrency(activeSegment.limit, 0)}
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <span className={styles.multiCenterTotalLabel}>
                                                    {lang === 'es' ? 'Total usado' : 'Total spent'}
                                                </span>
                                                <div className={styles.pctWrapper}>
                                                    {(overallPct > 100 || hasAnyOverBudget) && <WarningIcon />}
                                                    <span 
                                                        className={styles.multiCenterPct}
                                                        style={{ color: (overallPct > 100 || hasAnyOverBudget) ? 'var(--color-danger)' : undefined }}
                                                    >
                                                        {overallPct}%
                                                    </span>
                                                </div>
                                                <span 
                                                    className={styles.multiCenterAmount}
                                                    style={{ fontSize: `calc(var(--multi-amount-fs) * ${multiScale})` }}
                                                >
                                                    {multiAmountStr}
                                                </span>
                                                <span 
                                                    className={styles.multiCenterLimit}
                                                    style={{ fontSize: `calc(var(--multi-limit-fs) * ${multiScale})` }}
                                                >
                                                    {multiLimitStr}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {/* CASO 2: Dona Integrada */}
                        {variant === 'donut_integrated' && (
                            <div className={styles.donutContainer}>
                                <div className={styles.donutRingWrapper}>
                                    <BudgetDonutRing percentage={overallPct} label="" isOverLimit={overallPct > 100} />
                                    <div className={styles.customCenterOverlay}>
                                        <div className={styles.pctWrapper}>
                                            {overallPct > 100 && <WarningIcon />}
                                            <span 
                                                className={styles.customDonutPct}
                                                style={{ color: overallPct > 100 ? 'var(--color-danger)' : undefined }}
                                            >
                                                {overallPct}%
                                            </span>
                                        </div>
                                        <span 
                                            className={styles.customDonutAmount} 
                                            style={{ 
                                                color: overallPct > 100 ? 'var(--color-danger)' : undefined,
                                                fontSize: `calc(var(--donut-amount-fs) * ${integratedScale})`
                                            }}
                                        >
                                            {integratedAmountStr}
                                        </span>
                                        <span 
                                            className={styles.customDonutLimit}
                                            style={{ 
                                                fontSize: `calc(var(--donut-limit-fs) * ${integratedScale})`
                                            }}
                                        >
                                            {integratedLimitStr}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Lista de Filas de Categorías (Para variante de dona integrada y lineal puro) */}
                        {variant !== 'donut_multicategory' && (
                            <div className={styles.budgetRows}>
                                {budgetItems.map((item, index) => {
                                    const pct = item.limit > 0 ? Math.round((item.used / item.limit) * 100) : 0;
                                    const isOverBudget = item.used > item.limit;
                                    const barColor = isOverBudget ? 'var(--color-danger)' : item.color;
                                    const iconInfo = getCategoryIconInfo(item.label);

                                    return (
                                        <div 
                                            key={item.id} 
                                            className={`${styles.budgetRow} ${isSmallIcon ? styles.smallIconRow : ''}`}
                                            onClick={() => handleRowClick(item.label)}
                                            title={lang === 'es' ? `Ver transacciones de ${item.label}` : `View ${item.label} transactions`}
                                        >
                                            {isSmallIcon ? (
                                                <div className={styles.rowContent}>
                                                    <div className={styles.rowTop}>
                                                        <div className={styles.rowTopLeft}>
                                                            <div
                                                                className={styles.categoryIconSmall}
                                                                style={{ background: iconInfo.bg }}
                                                            >
                                                                {iconInfo.icon}
                                                            </div>
                                                            <span className={styles.categoryName}>{item.label}</span>
                                                        </div>
                                                        <div className={styles.pctOrHint}>
                                                            <span
                                                                className={styles.categoryPct}
                                                                style={{ color: isOverBudget ? 'var(--color-danger)' : item.color }}
                                                            >
                                                                {isOverBudget ? (
                                                                    <span className={styles.warningBadge}>
                                                                        <WarningIcon />
                                                                        {lang === 'es' ? 'Excedido' : 'Exceeded'}
                                                                    </span>
                                                                ) : (
                                                                    `${pct}%`
                                                                )}
                                                            </span>
                                                            <span 
                                                                className={styles.hoverHint}
                                                                style={{ color: isOverBudget ? 'var(--color-danger)' : item.color }}
                                                            >
                                                                {lang === 'es' ? 'Ver transacciones ↗' : 'View transactions ↗'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className={styles.barArea}>
                                                        <GlowProgressBar
                                                            percentage={pct}
                                                            color={barColor}
                                                            animationDelay={`${0.3 + index * 0.1}s`}
                                                        />
                                                    </div>

                                                    <div className={styles.rowBottom}>
                                                        <span className={styles.amountLeft}>{formatCurrency(item.used, 0)}</span>
                                                        <span className={styles.amountRight}>{formatCurrency(item.limit, 0)}</span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <div
                                                        className={styles.categoryIcon}
                                                        style={{ background: iconInfo.bg }}
                                                    >
                                                        {iconInfo.icon}
                                                    </div>
                                                    <div className={styles.rowContent}>
                                                        <div className={styles.rowTop}>
                                                            <span className={styles.categoryName}>{item.label}</span>
                                                            <div className={styles.pctOrHint}>
                                                                <span
                                                                    className={styles.categoryPct}
                                                                    style={{ color: isOverBudget ? 'var(--color-danger)' : item.color }}
                                                                >
                                                                    {isOverBudget ? (
                                                                        <span className={styles.warningBadge}>
                                                                            <WarningIcon />
                                                                            {lang === 'es' ? 'Excedido' : 'Exceeded'}
                                                                        </span>
                                                                    ) : (
                                                                        `${pct}%`
                                                                    )}
                                                                </span>
                                                                <span 
                                                                    className={styles.hoverHint}
                                                                    style={{ color: isOverBudget ? 'var(--color-danger)' : item.color }}
                                                                >
                                                                    {lang === 'es' ? 'Ver transacciones ↗' : 'View transactions ↗'}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className={styles.barArea}>
                                                            <GlowProgressBar
                                                                percentage={pct}
                                                                color={barColor}
                                                                animationDelay={`${0.3 + index * 0.1}s`}
                                                            />
                                                        </div>

                                                        <div className={styles.rowBottom}>
                                                            <span className={styles.amountLeft}>{formatCurrency(item.used, 0)}</span>
                                                            <span className={styles.amountRight}>{formatCurrency(item.limit, 0)}</span>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Footer total general (Para lineal puro, y para dona integrada compactada mediante CSS) */}
                        {variant !== 'donut_multicategory' && (
                            <div className={styles.totalFooter}>
                                <div className={styles.footerTop}>
                                    <span className={styles.footerLabel}>
                                        {lang === 'es' ? 'Total general' : 'Overall total'}
                                    </span>
                                    <span
                                        className={styles.footerPct}
                                        style={{ color: overallPct > 100 ? 'var(--color-danger)' : undefined }}
                                    >
                                        {overallPct > 100 ? (
                                            <span className={styles.warningBadge}>
                                                <WarningIcon />
                                                {lang === 'es' ? 'Excedido' : 'Exceeded'}
                                            </span>
                                        ) : (
                                            `${overallPct}%`
                                        )}
                                    </span>
                                </div>
                                <GlowProgressBar
                                    percentage={overallPct}
                                    color={overallPct > 100 ? 'var(--color-danger)' : 'linear-gradient(90deg, #3b82f6, #8b5cf6)'}
                                    height="6px"
                                    animationDelay="0.2s"
                                />
                                <div className={styles.footerBottom}>
                                    <span className={styles.amountLeft}>{formatCurrency(totalUsed, 0)}</span>
                                    <span className={styles.amountRight}>{formatCurrency(totalLimit, 0)}</span>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Card>
        </div>
    );
}
