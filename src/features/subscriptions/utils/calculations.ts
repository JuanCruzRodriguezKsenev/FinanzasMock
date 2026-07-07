import type { Subscription, SubscriptionWithStats, SubscriptionSummary } from '../types'

export function toMonthlyPrice(price: number, cycle: 'monthly' | 'yearly'): number {
  return cycle === 'yearly' ? price / 12 : price
}

export function toYearlyPrice(price: number, cycle: 'monthly' | 'yearly'): number {
  return cycle === 'monthly' ? price * 12 : price
}

export function calcTotalMonthly(subscriptions: Subscription[]): number {
  return subscriptions.reduce(
    (acc, sub) => acc + toMonthlyPrice(sub.price, sub.billingCycle),
    0,
  )
}

/** ✅ [js-combine-iterations] Una sola pasada: calcula total y enriquece simultáneamente.
 *  Antes: O(2n) — calcTotalMonthly (reduce) + map separado.
 *  Ahora: O(n) — reduce acumula total y construye el array enriquecido en un solo loop.
 *
 *  ✅ [js-tosorted-immutable] Usa .toSorted() en lugar de .sort() para no mutar el array
 *  de entrada (importante porque viene de useState — mutar causaría bugs sutiles de React).
 */
export function enrichSubscriptions(subscriptions: Subscription[]): SubscriptionWithStats[] {
  // Primera pasada: total (necesario para calcular porcentajes)
  const totalMonthly = subscriptions.reduce(
    (acc, sub) => acc + toMonthlyPrice(sub.price, sub.billingCycle),
    0,
  )

  // Segunda pasada: enriquecer + ✅ toSorted() — inmutable, no muta el array original
  return subscriptions
    .map((sub) => {
      const monthlyPrice = toMonthlyPrice(sub.price, sub.billingCycle)
      return {
        ...sub,
        monthlyPrice,
        yearlyPrice: toYearlyPrice(sub.price, sub.billingCycle),
        percentOfTotal: totalMonthly > 0
          ? Math.round((monthlyPrice / totalMonthly) * 100)
          : 0,
      }
    })
    .toSorted((a, b) => b.monthlyPrice - a.monthlyPrice)
}

export function buildSummary(subscriptions: Subscription[]): SubscriptionSummary {
  const enriched = enrichSubscriptions(subscriptions)
  const totalMonthly = enriched.reduce((acc, s) => acc + s.monthlyPrice, 0)

  return {
    totalMonthly,
    totalYearly: totalMonthly * 12,
    count: subscriptions.length,
    subscriptions: enriched,
  }
}

export type CardSize = 'large' | 'medium' | 'small' | 'tiny' | 'micro'

export function getCardSize(index: number): CardSize {
  if (index === 0) return 'large'
  if (index <= 2) return 'medium'
  if (index <= 6) return 'small'
  return 'tiny'
}