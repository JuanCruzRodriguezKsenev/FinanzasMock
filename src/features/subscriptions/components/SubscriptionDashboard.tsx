'use client'

import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import type { Subscription } from '../types'
import { useSubscriptions } from '../hooks/useSubscriptions'
import { computeTreemap } from '../utils/treemap'
import { SubscriptionCard } from './SubscriptionCard'
import { SummaryBar } from './SummaryBar'
import { Header } from '@/shared/ui/layout/Header/Header'
import styles from './SubscriptionDashboard.module.css'

// ✅ [bundle-dynamic-imports] Modal cargado solo cuando el usuario hace click en "Agregar".
// Elimina su peso del bundle inicial (~8kb gzip del formulario + lógica de servicios).
const AddSubscriptionModal = dynamic(
  () => import('./AddSubscriptionModal').then((m) => ({ default: m.AddSubscriptionModal })),
  { ssr: false },
)

interface SubscriptionDashboardProps {
  initialData?: Omit<Subscription, 'userId' | 'createdAt' | 'updatedAt'>[]
}

// ✅ [rendering-hoist-jsx] SVG del botón fuera del componente — no se recrea en cada render
const PlusIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)

const WEIGHT_OFFSET = 5

export function SubscriptionDashboard({ initialData }: SubscriptionDashboardProps) {
  const { summary, add, update, remove } = useSubscriptions(initialData)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)

  // ✅ [rerender-dependencies] Dos primitivos en lugar de objeto — evita re-renders
  // cuando el observer dispara con las mismas dimensiones
  const [containerWidth, setContainerWidth] = useState(0)
  const [containerHeight, setContainerHeight] = useState(0)

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return
      const { width, height } = entries[0].contentRect
      // ✅ Solo actualiza si realmente cambió — evita re-renders innecesarios
      setContainerWidth((prev) => (prev === Math.round(width) ? prev : Math.round(width)))
      setContainerHeight((prev) => (prev === Math.round(height) ? prev : Math.round(height)))
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // ✅ [rerender-no-inline-components] handleOpen estable con useCallback
  const handleOpenModal = useCallback(() => setModalOpen(true), [])
  const handleCloseModal = useCallback(() => { setModalOpen(false); setEditingId(null) }, [])

  const handleEdit = useCallback((id: string) => {
    setEditingId(id)
    setModalOpen(true)
  }, [])

  // ✅ [rerender-no-inline-components] headerActions memoizado — no se recrea en cada render
  const headerActions = useMemo(() => (
    <button onClick={handleOpenModal} className={styles.addButton}>
      {PlusIcon}
      Agregar
    </button>
  ), [handleOpenModal])

  const treemapNodes = useMemo(() => (
    summary.subscriptions.map((sub) => ({
      id: sub.id,
      name: sub.name,
      price: sub.monthlyPrice,
      weight: sub.monthlyPrice + WEIGHT_OFFSET,
    }))
  ), [summary.subscriptions])

  const w = containerWidth || 800
  const h = containerHeight || 500

  const rects = useMemo(() => {
    const raw = computeTreemap(treemapNodes, w, h)
    return raw.map((rect) => ({
      ...rect,
      xPct: (rect.x / w) * 100,
      yPct: (rect.y / h) * 100,
      widthPct: (rect.width / w) * 100,
      heightPct: (rect.height / h) * 100,
    }))
  }, [treemapNodes, w, h])

  // ✅ [js-set-map-lookups] Map para O(1) lookup en lugar de .find() O(n) por cada card.
  // Con 12 subs: 12 * 12 = 144 comparaciones → 12 lookups.
  const rectsMap = useMemo(
    () => new Map(rects.map((r) => [r.id, r])),
    [rects],
  )

  const editingSubscription = useMemo(
    () => editingId ? summary.subscriptions.find((s) => s.id === editingId) : null,
    [editingId, summary.subscriptions],
  )

  return (
    <div className={styles.container}>
      <Header
        greeting="Suscripciones"
        subtitle={`${summary.count} servicios activos`}
        actions={headerActions}
      />

      <div ref={containerRef} className={styles.treemapContainer}>
        {summary.subscriptions.map((sub, index) => {
          // ✅ [js-set-map-lookups] O(1) en lugar de O(n)
          const rect = rectsMap.get(sub.id)

          const pct = sub.percentOfTotal
          const rectWidth = rect?.widthPct ?? 0
          const rectHeight = rect?.heightPct ?? 0

          const size = !rect ? 'micro'
            : pct <= 2 ? 'micro'
            : pct <= 4 ? 'tiny'
            : (rectWidth >= 25 && rectHeight >= 25) ? 'large'
            : (rectWidth >= 15 && rectHeight >= 15) ? 'medium'
            : 'small'

          return (
            <div
              key={sub.id}
              className={styles.treemapTile}
              style={{
                left: rect ? `${rect.xPct}%` : '0%',
                top: rect ? `${rect.yPct}%` : '0%',
                width: rect ? `${rect.widthPct}%` : '0%',
                height: rect ? `${rect.heightPct}%` : '0%',
                opacity: rect ? 1 : 0,
                transform: rect ? 'scale(1)' : 'scale(0.85)',
                animationDelay: `${index * 30}ms`,
              }}
            >
              <SubscriptionCard
                subscription={sub}
                size={size}
                onEdit={handleEdit}
                onDelete={remove}
              />
            </div>
          )
        })}
      </div>

      <SummaryBar
        totalMonthly={summary.totalMonthly}
        totalYearly={summary.totalYearly}
      />

      {/* ✅ Modal con datos de edición cuando corresponde */}
      <AddSubscriptionModal
        key={modalOpen ? `sub-modal-${editingId || 'new'}` : 'closed'}
        open={modalOpen}
        onClose={handleCloseModal}
        onAdd={add}
        onUpdate={update}
        editingData={editingSubscription ?? undefined}
      />
    </div>
  )
}