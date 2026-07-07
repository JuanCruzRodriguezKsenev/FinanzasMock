"use server";

import { z } from 'zod';
import { dal } from '@/shared/services/dal';
import { revalidatePath } from 'next/cache';
import { Result, ok, err, validationError, AppError } from '@/shared/lib/result';
import type { Contact, ContactMethod } from '@/shared/services/types';

const CreateContactSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  alias: z.string().max(50, "El alias no puede superar los 50 caracteres").optional().or(z.literal("")).transform(val => val || undefined),
  email: z.string().email("Email inválido").optional().or(z.literal("")).transform(val => val || undefined),
  initialMethodType: z.enum(["CBU", "CVU", "Alias", "WalletAddress"]).optional().or(z.literal("")).transform(val => val || undefined),
  initialMethodValue: z.string().optional().or(z.literal("")).transform(val => val || undefined)
});

const AddContactMethodSchema = z.object({
  contactId: z.string().min(1, "El ID del contacto es requerido"),
  type: z.enum(["CBU", "CVU", "Alias", "WalletAddress"]),
  value: z.string().min(3, "El valor debe tener al menos 3 caracteres"),
  label: z.string().optional().or(z.literal("")).transform(val => val || undefined),
  isDefault: z.coerce.boolean().default(false)
});

const UpdateContactSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  alias: z.string().max(50, "El alias no puede superar los 50 caracteres").optional().or(z.literal("")).transform(val => val || undefined),
  email: z.string().email("Email inválido").optional().or(z.literal("")).transform(val => val || undefined)
});

export async function createContactAction(
  prevState: any,
  formData: FormData
): Promise<Result<Contact, AppError>> {
  const validated = CreateContactSchema.safeParse({
    name: formData.get('name'),
    alias: formData.get('alias'),
    email: formData.get('email'),
    initialMethodType: formData.get('initialMethodType'),
    initialMethodValue: formData.get('initialMethodValue')
  });

  if (!validated.success) {
    return err(validationError("Error de validación del contacto", undefined, validated.error.flatten().fieldErrors));
  }

  const res = await dal.createContact(validated.data);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/contactos', 'page');
  return ok(res.value);
}

export async function addContactMethodAction(
  prevState: any,
  formData: FormData
): Promise<Result<ContactMethod, AppError>> {
  const validated = AddContactMethodSchema.safeParse({
    contactId: formData.get('contactId'),
    type: formData.get('type'),
    value: formData.get('value'),
    label: formData.get('label'),
    isDefault: formData.get('isDefault') === 'true'
  });

  if (!validated.success) {
    return err(validationError("Error de validación del método", undefined, validated.error.flatten().fieldErrors));
  }

  const res = await dal.addContactMethod(validated.data);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/contactos', 'page');
  return ok(res.value);
}

export async function updateContactAction(
  id: string,
  prevState: any,
  formData: FormData
): Promise<Result<Contact, AppError>> {
  const validated = UpdateContactSchema.safeParse({
    name: formData.get('name'),
    alias: formData.get('alias'),
    email: formData.get('email')
  });

  if (!validated.success) {
    return err(validationError("Error de validación de actualización", undefined, validated.error.flatten().fieldErrors));
  }

  const res = await dal.updateContact(id, validated.data);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/contactos', 'page');
  return ok(res.value);
}

export async function deleteContactAction(
  id: string
): Promise<Result<void, AppError>> {
  if (!id) return err(validationError("ID de contacto no provisto"));

  const res = await dal.deleteContact(id);
  if (res.isErr) {
    return err(res.error);
  }

  revalidatePath('/[lang]/contactos', 'page');
  return ok(undefined);
}
