import { pgTable, text, timestamp, boolean, integer } from 'drizzle-orm/pg-core';
import { users } from "@/features/profile/schema.db";

// ─── ASSETS (bienes físicos) ──────────────────────────────────────
export const wealthAssets = pgTable('wealth_assets', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  type: text('type', { enum: ['real_estate', 'vehicle', 'other'] }).notNull(),

  // Valores en centavos
  purchasePrice: integer('purchase_price').notNull(),
  currentValue: integer('current_value').notNull(),
  currency: text('currency').default('USD').notNull(),

  description: text('description'),
  acquiredAt: timestamp('acquired_at'),

  // Inmueble específico
  address: text('address'),
  squareMeters: integer('square_meters'), // Metros cuadrados (multiplicado por 100 para decimales si es necesario)

  // Vehículo específico
  brand: text('brand'),
  model: text('model'),
  year: integer('year'),
  licensePlate: text('license_plate'),

  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ─── ASSET EXPENSES (gastos recurrentes) ─────────────────────────
export const wealthAssetExpenses = pgTable('wealth_asset_expenses', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  assetId: text('asset_id').notNull().references(() => wealthAssets.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  type: text('type', { enum: [
    'insurance',      // seguro
    'tax',            // impuesto / patente
    'maintenance',    // mantenimiento
    'service',        // service
    'repair',         // reparación
    'hoa',            // expensas
    'other',
  ]}).notNull(),

  amount: integer('amount').notNull(), // Centavos
  currency: text('currency').default('MXN').notNull(),
  frequency: text('frequency', { enum: ['monthly', 'quarterly', 'yearly', 'one_time'] }).notNull(),
  nextDueDate: timestamp('next_due_date'),

  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ─── ASSET INCOME (ingresos — alquiler) ──────────────────────────
export const wealthAssetIncome = pgTable('wealth_asset_income', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  assetId: text('asset_id').notNull().references(() => wealthAssets.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),

  type: text('type', { enum: ['rent', 'other'] }).default('rent').notNull(),
  amount: integer('amount').notNull(), // Centavos
  currency: text('currency').default('MXN').notNull(),
  frequency: text('frequency', { enum: ['monthly', 'quarterly', 'yearly'] }).default('monthly').notNull(),

  // Alquiler
  tenantName: text('tenant_name'),
  contractStart: timestamp('contract_start'),
  contractEnd: timestamp('contract_end'),

  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
