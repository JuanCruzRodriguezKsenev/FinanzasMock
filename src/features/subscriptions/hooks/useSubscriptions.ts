'use client'

import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import type { Subscription, NewSubscription } from '../types'
import { buildSummary } from '../utils/calculations'
import { getLogoConfig } from '../utils/logoMap'
import { createSubscription, updateSubscription, deleteSubscription } from '../actions/subscriptions.actions'

// ✅ [client-localstorage-schema] Versión del schema en la key.
// Si cambia la estructura de Subscription, bump STORAGE_VERSION y el storage se resetea limpio.
const STORAGE_KEY = 'subscriptions_v2'

const SEED_DATA: Omit<Subscription, 'userId' | 'createdAt' | 'updatedAt'>[] = [
  { id: 'sub_1',  name: 'Adobe Creative Cloud', logoKey: 'https://logo.clearbit.com/adobe.com',   price: 54.99, billingCycle: 'monthly', color: '#FF0000', category: 'design' },
  { id: 'sub_2',  name: 'Planet Fitness',        logoKey: 'https://logo.clearbit.com/planetfitness.com', price: 29.99, billingCycle: 'monthly', color: '#FFD700', category: 'fitness' },
  { id: 'sub_3',  name: 'ChatGPT Plus',          logoKey: 'https://logo.clearbit.com/openai.com', price: 20.00, billingCycle: 'monthly', color: '#10A37F', category: 'productivity' },
  { id: 'sub_4',  name: 'Netflix',               logoKey: 'https://logo.clearbit.com/netflix.com', price: 15.99, billingCycle: 'monthly', color: '#E50914', category: 'entertainment' },
  { id: 'sub_5',  name: 'YouTube Premium',       logoKey: 'https://logo.clearbit.com/youtube.com', price: 13.99, billingCycle: 'monthly', color: '#FF0000', category: 'entertainment' },
  { id: 'sub_6',  name: 'Figma',                 logoKey: 'https://logo.clearbit.com/figma.com',   price: 12.00, billingCycle: 'monthly', color: '#F24E1E', category: 'design' },
  { id: 'sub_7',  name: 'Amazon Prime',          logoKey: 'https://logo.clearbit.com/amazon.com',  price: 11.58, billingCycle: 'monthly', color: '#FF9900', category: 'entertainment' },
  { id: 'sub_8',  name: 'Spotify',               logoKey: 'https://logo.clearbit.com/spotify.com', price: 10.99, billingCycle: 'monthly', color: '#1DB954', category: 'entertainment' },
  { id: 'sub_9',  name: 'NordVPN',               logoKey: 'https://logo.clearbit.com/nordvpn.com', price: 8.00,  billingCycle: 'monthly', color: '#4687FF', category: 'security' },
  { id: 'sub_10', name: 'Disney+',               logoKey: 'https://logo.clearbit.com/disneyplus.com',  price: 8.00,  billingCycle: 'monthly', color: '#113CCF', category: 'entertainment' },
  { id: 'sub_11', name: 'Notion',                logoKey: 'https://logo.clearbit.com/notion.so',  price: 8.00,  billingCycle: 'monthly', color: '#000000', category: 'productivity' },
  { id: 'sub_12', name: 'iCloud+',               logoKey: 'https://logo.clearbit.com/apple.com',   price: 3.00,  billingCycle: 'monthly', color: '#000000', category: 'storage' },
]


export function useSubscriptions(
  initialData?: Omit<Subscription, 'userId' | 'createdAt' | 'updatedAt'>[],
) {
  // ✅ [rerender-lazy-state-init] Inicializamos el estado con initialData (fuente de verdad) o SEED_DATA
  // de manera idéntica en el servidor (SSR) y el cliente, evitando cualquier error de hidratación.
  const [items, setItems] = useState<Subscription[]>(() => {
    const fallback = initialData || SEED_DATA
    const now = new Date()
    return fallback.map((s) => ({
      ...s,
      userId: 'local',
      createdAt: now,
      updatedAt: now,
    })) as Subscription[]
  })

  // ✅ [client-localstorage-schema] Cargamos desde localStorage sólo en el montaje del cliente (useEffect)
  // y únicamente cuando no estamos en modo base de datos (initialData es undefined).
  useEffect(() => {
    if (!initialData) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw) as Subscription[]
          setItems(
            parsed.map((s) => ({
              ...s,
              createdAt: new Date(s.createdAt),
              updatedAt: new Date(s.updatedAt),
            }))
          )
        }
      } catch (e) {
        console.error('Error al cargar datos desde localStorage:', e)
      }
    }
  }, [initialData])


  // ✅ [client-localstorage-schema] Sincroniza localStorage en cada cambio.
  // useRef previene que el primer render (hidratación) sobreescriba datos del servidor.
  const isFirstRender = useRef(true)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    // Solo persistir si no hay datos del servidor (modo local/dev)
    if (!initialData) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
      } catch {
        // localStorage lleno o bloqueado — silencioso
      }
    }
  }, [items, initialData])

  const add = useCallback((data: NewSubscription) => {
    if (!initialData) {
      const now = new Date()
      const logoConfig = getLogoConfig(data.logoKey)
      const newSub: Subscription = {
        ...data,
        id: crypto.randomUUID(),
        userId: 'local',
        color: data.color || logoConfig.bgColor,
        createdAt: now,
        updatedAt: now,
      }
      setItems((prev) => [...prev, newSub])
    } else {
      createSubscription(data)
        .then((created) => {
          if (created) {
            setItems((prev) => [
              ...prev,
              {
                ...created,
                price: Number(created.price),
                createdAt: new Date(created.createdAt),
                updatedAt: new Date(created.updatedAt),
              } as Subscription,
            ])
          }
        })
        .catch((err) => {
          console.error('Error saving subscription to DB:', err)
        })
    }
  }, [initialData])

  const update = useCallback((id: string, data: Partial<NewSubscription>) => {
    if (!initialData) {
      setItems((prev) =>
        prev.map((sub) =>
          sub.id === id ? { ...sub, ...data, updatedAt: new Date() } : sub,
        ),
      )
    } else {
      // Optimistic update
      setItems((prev) =>
        prev.map((sub) =>
          sub.id === id ? { ...sub, ...data, updatedAt: new Date() } : sub,
        ),
      )
      updateSubscription(id, data).catch((err) => {
        console.error('Error updating subscription in DB:', err)
      })
    }
  }, [initialData])

  const remove = useCallback((id: string) => {
    if (!initialData) {
      setItems((prev) => prev.filter((sub) => sub.id !== id))
    } else {
      // Optimistic delete
      setItems((prev) => prev.filter((sub) => sub.id !== id))
      deleteSubscription(id).catch((err) => {
        console.error('Error deleting subscription from DB:', err)
      })
    }
  }, [initialData])

  const summary = useMemo(() => buildSummary(items), [items])

  return { items, summary, add, update, remove }
}