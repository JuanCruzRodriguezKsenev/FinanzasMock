"use server";

import { z } from 'zod';
import { dal } from '@/shared/services/dal';
import { revalidatePath } from 'next/cache';
import { Result, ok, err, validationError, AppError } from '@/shared/lib/result';
import type { Debt } from '@/shared/services/types';

const DebtSchema = z.object({
  name: z.string().min(2, "El nombre de la deuda debe tener al menos 2 caracteres"),
  institution: z.string().max(100, "El nombre de la institución es demasiado largo").optional().or(z.literal("")).transform(val => val || undefined),
  type: z.enum(["personal_loan", "mortgage", "car_loan", "student_loan", "credit_line", "other"]),
  originalAmount: z.coerce.number().positive("El monto original debe ser mayor a cero"),
  currentBalance: z.coerce.number().min(0, "El saldo actual no puede ser menor a cero"),
  currency: z.string().min(1, "La moneda es requerida"),
  interestRate: z.coerce.number().min(0).optional().or(z.literal("")).transform(val => val === "" ? undefined : Number(val)),
  installments: z.coerce.number().int().positive().optional().or(z.literal("")).transform(val => val === "" ? undefined : Number(val)),
  installmentsPaid: z.coerce.number().int().min(0).default(0),
  installmentAmount: z.coerce.number().min(0).optional().or(z.literal("")).transform(val => val === "" ? undefined : Number(val)),
  startDate: z.string().optional().or(z.literal("")).transform(val => val || undefined),
  endDate: z.string().optional().or(z.literal("")).transform(val => val || undefined),
  nextDueDate: z.string().optional().or(z.literal("")).transform(val => val || undefined),
  dueDay: z.coerce.number().int().min(1).max(31).optional().or(z.literal("")).transform(val => val === "" ? undefined : Number(val)),
  autoDebit: z.coerce.boolean().default(false),
  notes: z.string().max(500, "Las notas no pueden superar los 500 caracteres").optional().or(z.literal("")).transform(val => val || undefined)
});

export async function createDebtAction(
  prevState: any,
  formData: FormData
): Promise<Result<Debt, AppError>> {
  const validated = DebtSchema.safeParse({
    name: formData.get('name'),
    institution: formData.get('institution'),
    type: formData.get('type'),
    originalAmount: formData.get('originalAmount'),
    currentBalance: formData.get('currentBalance'),
    currency: formData.get('currency') || 'ARS',
    interestRate: formData.get('interestRate'),
    installments: formData.get('installments'),
    installmentsPaid: formData.get('installmentsPaid') || 0,
    installmentAmount: formData.get('installmentAmount'),
    startDate: formData.get('startDate'),
    endDate: formData.get('endDate'),
    nextDueDate: formData.get('nextDueDate'),
    dueDay: formData.get('dueDay'),
    autoDebit: formData.get('autoDebit') === 'true',
    notes: formData.get('notes')
  });

  if (!validated.success) {
    return err(validationError("Error de validación de deuda", undefined, validated.error.flatten().fieldErrors));
  }

  // Convert float values to cents
  const payload = {
    ...validated.data,
    originalAmount: Math.round(validated.data.originalAmount * 100),
    currentBalance: Math.round(validated.data.currentBalance * 100),
    installmentAmount: validated.data.installmentAmount !== undefined 
      ? Math.round(validated.data.installmentAmount * 100) 
      : undefined
  };

  const res = await dal.createDebt(payload);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/deudas', 'page');
  return ok(res.value);
}

export async function updateDebtAction(
  id: string,
  prevState: any,
  formData: FormData
): Promise<Result<Debt, AppError>> {
  const validated = DebtSchema.safeParse({
    name: formData.get('name'),
    institution: formData.get('institution'),
    type: formData.get('type'),
    originalAmount: formData.get('originalAmount'),
    currentBalance: formData.get('currentBalance'),
    currency: formData.get('currency') || 'ARS',
    interestRate: formData.get('interestRate'),
    installments: formData.get('installments'),
    installmentsPaid: formData.get('installmentsPaid') || 0,
    installmentAmount: formData.get('installmentAmount'),
    startDate: formData.get('startDate'),
    endDate: formData.get('endDate'),
    nextDueDate: formData.get('nextDueDate'),
    dueDay: formData.get('dueDay'),
    autoDebit: formData.get('autoDebit') === 'true',
    notes: formData.get('notes')
  });

  if (!validated.success) {
    return err(validationError("Error de validación al actualizar deuda", undefined, validated.error.flatten().fieldErrors));
  }

  // Convert float values to cents
  const payload = {
    ...validated.data,
    originalAmount: Math.round(validated.data.originalAmount * 100),
    currentBalance: Math.round(validated.data.currentBalance * 100),
    installmentAmount: validated.data.installmentAmount !== undefined 
      ? Math.round(validated.data.installmentAmount * 100) 
      : undefined
  };

  const res = await dal.updateDebt(id, payload);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/deudas', 'page');
  return ok(res.value);
}

export async function deleteDebtAction(
  id: string
): Promise<Result<void, AppError>> {
  if (!id) return err(validationError("ID de deuda no provisto"));

  const res = await dal.deleteDebt(id);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/deudas', 'page');
  return ok(undefined);
}
