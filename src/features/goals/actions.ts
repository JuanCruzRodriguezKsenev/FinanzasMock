"use server";

import { z } from 'zod';
import { dal } from '@/shared/services/dal';
import { revalidatePath } from 'next/cache';
import { Result, ok, err, validationError, AppError } from '@/shared/lib/result';
import { Goal } from '@/shared/db/db';

const GoalSchema = z.object({
  name: z.string().min(3, "El nombre de la meta debe tener mínimo 3 caracteres"),
  current: z.coerce.number().min(0, "El monto actual debe ser cero o mayor"),
  total: z.coerce.number().positive("El monto objetivo debe ser mayor a cero"),
  color: z.string().startsWith("#", "Debe ser un código hexadecimal válido"),
  tag: z.string().min(2, "La etiqueta debe ser válida"),
  date: z.string().min(5, "La fecha debe estar definida"),
  emoji: z.string().optional()
});

const ContributeSchema = z.object({
  id: z.string().min(1, "El ID de la meta es requerido"),
  amount: z.coerce.number().positive("El monto a aportar debe ser mayor a cero")
});

export async function createGoalAction(
  prevState: any, 
  formData: FormData
): Promise<Result<Goal, AppError>> {
  const validatedFields = GoalSchema.safeParse({
    name: formData.get('name'),
    current: formData.get('current') || 0,
    total: formData.get('total'),
    color: formData.get('color') || '#3b82f6',
    tag: formData.get('tag'),
    date: formData.get('date'),
    emoji: formData.get('emoji') || '🎯'
  });

  if (!validatedFields.success) {
    return err(validationError("Error de validación de campos", undefined, validatedFields.error.flatten().fieldErrors));
  }

  const newGoalResult = await dal.createGoal(validatedFields.data);
  if (newGoalResult.isErr) {
    return newGoalResult;
  }

  revalidatePath('/[lang]/metas', 'page');
  return ok(newGoalResult.value);
}

export async function contributeToGoalAction(
  prevState: any, 
  formData: FormData
): Promise<Result<Goal, AppError>> {
  const id = formData.get('id') as string;
  const amountStr = formData.get('amount') as string;
  const currentTotalStr = formData.get('currentTotal') as string;

  const validatedFields = ContributeSchema.safeParse({
    id,
    amount: amountStr
  });

  if (!validatedFields.success) {
    return err(validationError("Error de validación del aporte", undefined, validatedFields.error.flatten().fieldErrors));
  }

  const currentTotal = Number(currentTotalStr) || 0;
  const newCurrent = currentTotal + validatedFields.data.amount;
  const updatedGoalResult = await dal.updateGoalCurrent(id, newCurrent);

  if (updatedGoalResult.isErr) {
    return updatedGoalResult;
  }

  revalidatePath('/[lang]/metas', 'page');
  return ok(updatedGoalResult.value);
}
