// src/app/[lang]/(main)/subscriptions/page.tsx
//
// Server Component — fetcha datos y pasa al Client Component.
// Mientras no conectes Drizzle, el dashboard usa seed data automáticamente.

import { SubscriptionDashboard } from '@/features/subscriptions/components/SubscriptionDashboard'
import { getSubscriptions } from '@/features/subscriptions/actions/subscriptions.actions'

export default async function SubscriptionsPage() {
  let data = undefined
  try {
    const res = await getSubscriptions()
    if (res) {
      data = res.map(sub => ({
        id: sub.id,
        name: sub.name,
        logoKey: sub.logoKey,
        price: Number(sub.price),
        billingCycle: sub.billingCycle,
        color: sub.color,
        category: sub.category
      }))
    }
  } catch (error) {
    console.error('Error fetching subscriptions for page:', error)
  }

  return <SubscriptionDashboard initialData={data} />
}

export const metadata = {
  title: 'Suscripciones',
  description: 'Gestiona tus suscripciones activas y visualiza el gasto mensual',
}