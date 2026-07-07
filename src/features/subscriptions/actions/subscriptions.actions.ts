'use server'

import { cache } from 'react'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { dal } from '@/shared/services/dal'

// ✅ [server-cache-react] React.cache() deduplica la query dentro del mismo request.
// Si otro RSC en el árbol llama a getSubscriptions(), reutiliza el resultado sin ir a DB.
export const getSubscriptions = cache(async () => {
  try {
    const res = await dal.getSubscriptions()
    if (res.isErr) {
      console.error('Error fetching subscriptions:', res.error)
      return null
    }
    return res.value
  } catch (error) {
    if (error && typeof error === 'object' && 'digest' in error && error.digest === 'DYNAMIC_SERVER_USAGE') {
      throw error
    }
    if (error instanceof Error && error.message.includes('Dynamic server usage')) {
      throw error
    }
    console.error('Error fetching subscriptions:', error)
    return null
  }
})

// ✅ [server-auth-actions] Schema Zod valida todos los inputs antes de tocar la DB.
// Evita inyecciones de tipos (ej: price como string arbitrario, category inventada).
const NewSubscriptionSchema = z.object({
  name: z.string().min(1).max(100),
  logoKey: z.string().min(1).max(1000),
  price: z.number().positive().max(99_999),
  billingCycle: z.enum(['monthly', 'yearly']),
  color: z.string().regex(/^#[0-9A-Fa-f]{3,6}$/),
  category: z.enum(['design', 'productivity', 'entertainment', 'fitness', 'security', 'storage', 'other']),
})

const UpdateSubscriptionSchema = NewSubscriptionSchema.partial()

export async function createSubscription(rawData: unknown) {
  // ✅ Validación de schema antes de cualquier operación
  const parsed = NewSubscriptionSchema.safeParse(rawData)
  if (!parsed.success) {
    throw new Error(`Invalid subscription data: ${parsed.error.message}`)
  }

  const res = await dal.createSubscription(parsed.data)
  if (res.isErr) {
    throw new Error(`Error creating subscription: ${res.error.message}`)
  }

  revalidatePath('/[lang]/(main)/subscriptions', 'page')
  return res.value
}

export async function updateSubscription(id: string, rawData: unknown) {
  const parsed = UpdateSubscriptionSchema.safeParse(rawData)
  if (!parsed.success) {
    throw new Error(`Invalid update data: ${parsed.error.message}`)
  }

  const res = await dal.updateSubscription(id, parsed.data)
  if (res.isErr) {
    throw new Error(`Error updating subscription: ${res.error.message}`)
  }

  revalidatePath('/[lang]/(main)/subscriptions', 'page')
  return res.value
}

export async function deleteSubscription(id: string) {
  // ✅ [js-early-exit] Validación temprana antes de ir a la DB
  if (!id || typeof id !== 'string') throw new Error('Invalid subscription id')

  const res = await dal.deleteSubscription(id)
  if (res.isErr) {
    throw new Error(`Error deleting subscription: ${res.error.message}`)
  }

  revalidatePath('/[lang]/(main)/subscriptions', 'page')
}