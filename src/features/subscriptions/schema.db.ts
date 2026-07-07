import { pgTable, text, numeric, timestamp, pgEnum } from 'drizzle-orm/pg-core'

export const billingCycleEnum = pgEnum('billing_cycle', ['monthly', 'yearly'])

export const subscriptionCategoryEnum = pgEnum('subscription_category', [
  'design',
  'productivity',
  'entertainment',
  'fitness',
  'security',
  'storage',
  'other',
])

export const subscriptions = pgTable('subscriptions', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  logoKey: text('logo_key').notNull().default('default'), // mapea a ícono conocido
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  billingCycle: billingCycleEnum('billing_cycle').notNull().default('monthly'),
  color: text('color').notNull().default('#EEF2FF'), // pastel hex
  category: subscriptionCategoryEnum('category').notNull().default('other'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export type Subscription = typeof subscriptions.$inferSelect
export type NewSubscription = typeof subscriptions.$inferInsert