"use server";

import { z } from 'zod';
import { dal } from '@/shared/services/dal';
import { revalidatePath } from 'next/cache';
import { Result, ok, err, validationError, AppError } from '@/shared/lib/result';
import type { Card } from '@/shared/services/types';

const CardSchema = z.object({
  accountId: z.string().min(1, "La cuenta asociada es requerida"),
  type: z.enum(["debit", "credit"]),
  network: z.enum(["visa", "mastercard", "amex", "other"]),
  label: z.string().max(100, "El nombre de la tarjeta no puede superar los 100 caracteres").optional().or(z.literal("")).transform(val => val || undefined),
  lastFour: z.string().length(4, "Los últimos 4 dígitos deben tener exactamente 4 caracteres").optional().or(z.literal("")).transform(val => val || undefined),
  limit: z.coerce.number().min(0).default(0),
  currentBalance: z.coerce.number().min(0).default(0),
  closingDay: z.coerce.number().min(1).max(31).optional().or(z.literal("")).transform(val => val === "" ? undefined : Number(val)),
  dueDay: z.coerce.number().min(1).max(31).optional().or(z.literal("")).transform(val => val === "" ? undefined : Number(val)),
  autoDebit: z.coerce.boolean().default(false)
});

export async function createCardAction(
  prevState: any,
  formData: FormData
): Promise<Result<Card, AppError>> {
  const validated = CardSchema.safeParse({
    accountId: formData.get('accountId'),
    type: formData.get('type'),
    network: formData.get('network'),
    label: formData.get('label'),
    lastFour: formData.get('lastFour'),
    limit: formData.get('limit') || 0,
    currentBalance: formData.get('currentBalance') || 0,
    closingDay: formData.get('closingDay'),
    dueDay: formData.get('dueDay'),
    autoDebit: formData.get('autoDebit') === 'true'
  });

  if (!validated.success) {
    return err(validationError("Error de validación de tarjeta", undefined, validated.error.flatten().fieldErrors));
  }

  // Convert float values to cents on the boundary as the schema expects integer values
  const payload = {
    ...validated.data,
    limit: Math.round(validated.data.limit * 100),
    currentBalance: Math.round(validated.data.currentBalance * 100),
  };

  const res = await dal.createCard(payload);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/tarjetas', 'page');
  return ok(res.value);
}

export async function updateCardAction(
  id: string,
  prevState: any,
  formData: FormData
): Promise<Result<Card, AppError>> {
  const validated = CardSchema.safeParse({
    accountId: formData.get('accountId'),
    type: formData.get('type'),
    network: formData.get('network'),
    label: formData.get('label'),
    lastFour: formData.get('lastFour'),
    limit: formData.get('limit') || 0,
    currentBalance: formData.get('currentBalance') || 0,
    closingDay: formData.get('closingDay'),
    dueDay: formData.get('dueDay'),
    autoDebit: formData.get('autoDebit') === 'true'
  });

  if (!validated.success) {
    return err(validationError("Error de validación al actualizar tarjeta", undefined, validated.error.flatten().fieldErrors));
  }

  // Convert float values to cents
  const payload = {
    ...validated.data,
    limit: Math.round(validated.data.limit * 100),
    currentBalance: Math.round(validated.data.currentBalance * 100),
  };

  const res = await dal.updateCard(id, payload);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/tarjetas', 'page');
  return ok(res.value);
}

export async function deleteCardAction(
  id: string
): Promise<Result<void, AppError>> {
  if (!id) return err(validationError("ID de tarjeta no provisto"));

  const res = await dal.deleteCard(id);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/tarjetas', 'page');
  return ok(undefined);
}
