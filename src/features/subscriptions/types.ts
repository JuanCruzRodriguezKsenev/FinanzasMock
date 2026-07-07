export type BillingCycle = 'monthly' | 'yearly'

export type SubscriptionCategory =
  | 'design'
  | 'productivity'
  | 'entertainment'
  | 'fitness'
  | 'security'
  | 'storage'
  | 'other'

export interface Subscription {
  id: string
  userId: string
  name: string
  logoKey: string
  price: number
  billingCycle: BillingCycle
  color: string
  category: SubscriptionCategory
  createdAt: Date
  updatedAt: Date
}

export type NewSubscription = Omit<Subscription, 'id' | 'userId' | 'createdAt' | 'updatedAt'>

export interface SubscriptionWithStats extends Subscription {
  monthlyPrice: number  // normalizado siempre a mensual
  yearlyPrice: number
  percentOfTotal: number
}

export interface SubscriptionSummary {
  totalMonthly: number
  totalYearly: number
  count: number
  subscriptions: SubscriptionWithStats[]
}