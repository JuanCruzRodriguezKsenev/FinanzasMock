"use server";

import { Result, ok, err, internalError, validationError } from "@/shared/lib/result";
import { auth } from "@/auth";
import { db } from "@/shared/lib/db";
import { users } from "@/features/profile/schema.db";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

export async function getProfile(): Promise<Result<{ name: string | null; email: string }>> {
  const session = await auth();
  if (!session?.user?.id) return err(internalError("No autenticado"));

  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
  });

  if (!user) return err(internalError("Usuario no encontrado"));
  return ok({ name: user.name, email: user.email });
}

export async function updateProfile(input: { name: string }): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) return err(internalError("No autenticado"));

  const name = input.name?.trim();
  if (!name || name.length < 2) return err(validationError("El nombre debe tener al menos 2 caracteres", "name"));
  if (name.length > 80)         return err(validationError("El nombre no puede superar 80 caracteres", "name"));

  await db.update(users).set({ name }).where(eq(users.id, session.user.id));
  revalidatePath("/[lang]", "layout");
  return ok(undefined);
}

export async function updatePassword(input: { current: string; next: string }): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) return err(internalError("No autenticado"));

  if (!input.next || input.next.length < 8)
    return err(validationError("La nueva contraseña debe tener al menos 8 caracteres", "next"));

  const user = await db.query.users.findFirst({ where: eq(users.id, session.user.id) });
  if (!user?.password) return err(internalError("Este usuario no tiene contraseña local"));

  const valid = await bcrypt.compare(input.current, user.password);
  if (!valid) return err(validationError("La contraseña actual es incorrecta", "current"));

  const hashed = await bcrypt.hash(input.next, 12);
  await db.update(users).set({ password: hashed }).where(eq(users.id, session.user.id));
  return ok(undefined);
}
