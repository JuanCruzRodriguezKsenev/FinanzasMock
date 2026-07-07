"use server";

import { db } from "@/shared/lib/db";
import { users } from "@/features/profile/schema.db";
import { Result, ok, err, internalError } from "@/shared/lib/result";
import { logger } from "@/shared/lib/logger";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

// Recibimos un payload genérico porque el hook manda un objeto plano, no un FormData.
export async function registerUser(payload: any): Promise<Result<{ success: boolean }>> {
  try {
    // Extracción dinámica: soporta el objeto plano de tu hook o un FormData nativo.
    const name = payload instanceof FormData ? payload.get("name")?.toString() : payload?.name;
    const email = payload instanceof FormData ? payload.get("email")?.toString() : payload?.email;
    const password = payload instanceof FormData ? payload.get("password")?.toString() : payload?.password;

    // 1. Validación básica
    if (!email || !password || password.length < 6) {
      return err(internalError("Datos de registro inválidos o incompletos."));
    }

    // 2. Data Isolation: Verificar que el correo no exista
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .then((res) => res[0]);

    if (existingUser) {
      return err(internalError("Este correo electrónico ya está registrado."));
    }

    // 3. Ciberseguridad: Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Insertar en Neon (Drizzle auto-generará el UUID de texto)
    await db.insert(users).values({
      name: name || "Usuario",
      email,
      password: hashedPassword,
    });

    logger.info({ action: "registerUser_success", email });
    
    return ok({ success: true });

  } catch (error: any) {
    logger.error({ action: "registerUser_error", error: error.message });
    return err(internalError("Error al crear usuario", { technical: error.message }));
  }
}
