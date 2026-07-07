"use server";

import { z } from 'zod';
import { dal } from '@/shared/services/dal';
import { revalidatePath } from 'next/cache';
import { Result, ok, err, validationError, AppError } from '@/shared/lib/result';
import type { WealthAsset, WealthAssetExpense, WealthAssetIncome } from '@/shared/services/types';

const AssetSchema = z.object({
  name: z.string().min(2, "El nombre del bien debe tener al menos 2 caracteres"),
  type: z.enum(["real_estate", "vehicle", "other"]),
  purchasePrice: z.coerce.number().positive("El precio de compra debe ser mayor a cero"),
  currentValue: z.coerce.number().min(0, "El valor estimado no puede ser menor a cero"),
  currency: z.string().min(1, "La moneda es requerida"),
  description: z.string().max(500, "La descripción no puede superar los 500 caracteres").optional().or(z.literal("")).transform(val => val || undefined),
  acquiredAt: z.string().optional().or(z.literal("")).transform(val => val || undefined),
  // Real Estate (Inmueble)
  address: z.string().max(255, "La dirección es demasiado larga").optional().or(z.literal("")).transform(val => val || undefined),
  squareMeters: z.coerce.number().min(0).optional().or(z.literal("")).transform(val => val === "" ? undefined : Number(val)),
  // Vehicle (Vehículo)
  brand: z.string().max(50, "La marca es demasiado larga").optional().or(z.literal("")).transform(val => val || undefined),
  model: z.string().max(50, "El modelo es demasiado largo").optional().or(z.literal("")).transform(val => val || undefined),
  year: z.coerce.number().int().min(1900).max(2100).optional().or(z.literal("")).transform(val => val === "" ? undefined : Number(val)),
  licensePlate: z.string().max(20, "La patente es demasiado larga").optional().or(z.literal("")).transform(val => val || undefined)
});

const ExpenseSchema = z.object({
  assetId: z.string().min(1, "El ID del activo es requerido"),
  name: z.string().min(2, "El concepto debe tener al menos 2 caracteres"),
  type: z.enum(["insurance", "tax", "maintenance", "service", "repair", "hoa", "other"]),
  amount: z.coerce.number().positive("El monto debe ser mayor a cero"),
  currency: z.string().min(1, "La moneda es requerida"),
  frequency: z.enum(["monthly", "quarterly", "yearly", "one_time"]),
  nextDueDate: z.string().optional().or(z.literal("")).transform(val => val || undefined)
});

const IncomeSchema = z.object({
  assetId: z.string().min(1, "El ID del activo es requerido"),
  type: z.enum(["rent", "other"]),
  amount: z.coerce.number().positive("El monto debe ser mayor a cero"),
  currency: z.string().min(1, "La moneda es requerida"),
  frequency: z.enum(["monthly", "quarterly", "yearly"]),
  tenantName: z.string().max(100, "El nombre del inquilino es demasiado largo").optional().or(z.literal("")).transform(val => val || undefined),
  contractStart: z.string().optional().or(z.literal("")).transform(val => val || undefined),
  contractEnd: z.string().optional().or(z.literal("")).transform(val => val || undefined)
});

export async function createAssetAction(
  prevState: any,
  formData: FormData
): Promise<Result<WealthAsset, AppError>> {
  const validated = AssetSchema.safeParse({
    name: formData.get('name'),
    type: formData.get('type'),
    purchasePrice: formData.get('purchasePrice'),
    currentValue: formData.get('currentValue'),
    currency: formData.get('currency') || 'ARS',
    description: formData.get('description'),
    acquiredAt: formData.get('acquiredAt'),
    address: formData.get('address'),
    squareMeters: formData.get('squareMeters'),
    brand: formData.get('brand'),
    model: formData.get('model'),
    year: formData.get('year'),
    licensePlate: formData.get('licensePlate')
  });

  if (!validated.success) {
    return err(validationError("Error de validación de activo fijo", undefined, validated.error.flatten().fieldErrors));
  }

  // Convert float to cents
  const payload = {
    ...validated.data,
    purchasePrice: Math.round(validated.data.purchasePrice * 100),
    currentValue: Math.round(validated.data.currentValue * 100)
  };

  const res = await dal.createWealthAsset(payload);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/patrimonio', 'page');
  return ok(res.value);
}

export async function updateAssetAction(
  id: string,
  prevState: any,
  formData: FormData
): Promise<Result<WealthAsset, AppError>> {
  const validated = AssetSchema.safeParse({
    name: formData.get('name'),
    type: formData.get('type'),
    purchasePrice: formData.get('purchasePrice'),
    currentValue: formData.get('currentValue'),
    currency: formData.get('currency') || 'ARS',
    description: formData.get('description'),
    acquiredAt: formData.get('acquiredAt'),
    address: formData.get('address'),
    squareMeters: formData.get('squareMeters'),
    brand: formData.get('brand'),
    model: formData.get('model'),
    year: formData.get('year'),
    licensePlate: formData.get('licensePlate')
  });

  if (!validated.success) {
    return err(validationError("Error de validación al actualizar activo fijo", undefined, validated.error.flatten().fieldErrors));
  }

  // Convert float to cents
  const payload = {
    ...validated.data,
    purchasePrice: Math.round(validated.data.purchasePrice * 100),
    currentValue: Math.round(validated.data.currentValue * 100)
  };

  const res = await dal.updateWealthAsset(id, payload);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/patrimonio', 'page');
  return ok(res.value);
}

export async function deleteAssetAction(
  id: string
): Promise<Result<void, AppError>> {
  if (!id) return err(validationError("ID de activo no provisto"));

  const res = await dal.deleteWealthAsset(id);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/patrimonio', 'page');
  return ok(undefined);
}

export async function createExpenseAction(
  prevState: any,
  formData: FormData
): Promise<Result<WealthAssetExpense, AppError>> {
  const validated = ExpenseSchema.safeParse({
    assetId: formData.get('assetId'),
    name: formData.get('name'),
    type: formData.get('type'),
    amount: formData.get('amount'),
    currency: formData.get('currency') || 'ARS',
    frequency: formData.get('frequency'),
    nextDueDate: formData.get('nextDueDate')
  });

  if (!validated.success) {
    return err(validationError("Error de validación de gasto de activo", undefined, validated.error.flatten().fieldErrors));
  }

  // Convert float to cents
  const payload = {
    ...validated.data,
    amount: Math.round(validated.data.amount * 100)
  };

  const res = await dal.createWealthAssetExpense(payload);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/patrimonio', 'page');
  return ok(res.value);
}

export async function createIncomeAction(
  prevState: any,
  formData: FormData
): Promise<Result<WealthAssetIncome, AppError>> {
  const validated = IncomeSchema.safeParse({
    assetId: formData.get('assetId'),
    type: formData.get('type'),
    amount: formData.get('amount'),
    currency: formData.get('currency') || 'ARS',
    frequency: formData.get('frequency'),
    tenantName: formData.get('tenantName'),
    contractStart: formData.get('contractStart'),
    contractEnd: formData.get('contractEnd')
  });

  if (!validated.success) {
    return err(validationError("Error de validación de renta de activo", undefined, validated.error.flatten().fieldErrors));
  }

  // Convert float to cents
  const payload = {
    ...validated.data,
    amount: Math.round(validated.data.amount * 100)
  };

  const res = await dal.createWealthAssetIncome(payload);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/patrimonio', 'page');
  return ok(res.value);
}
