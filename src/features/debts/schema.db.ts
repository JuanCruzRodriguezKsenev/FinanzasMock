import { pgTable, text, timestamp, boolean, integer } from 'drizzle-orm/pg-core';
import { users } from "@/features/profile/schema.db";

export const debts = pgTable('debts', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  institution: text('institution'), // Nombre de la institución como texto
  name: text('name').notNull(),
  type: text('type', { enum: [
    'personal_loan',  // préstamo personal
    'mortgage',       // hipoteca
    'car_loan',       // préstamo automotor
    'student_loan',   // préstamo estudiantil
    'credit_line',    // línea de crédito
    'other',
  ]}).notNull(),

  // Montos en centavos
  originalAmount: integer('original_amount').notNull(),
  currentBalance: integer('current_balance').notNull(),
  currency: text('currency').default('MXN').notNull(),

  // Condiciones (tasa de interés * 100, ej: 15.5% = 1550)
  interestRate: integer('interest_rate'),  
  installments: integer('installments'),           // cuotas totales
  installmentsPaid: integer('installments_paid').default(0).notNull(),
  installmentAmount: integer('installment_amount'), // valor cuota en centavos

  // Fechas
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  nextDueDate: timestamp('next_due_date'),
  dueDay: integer('due_day'),               // día del mes

  // Estado
  autoDebit: boolean('auto_debit').default(false).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  notes: text('notes'),

  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
