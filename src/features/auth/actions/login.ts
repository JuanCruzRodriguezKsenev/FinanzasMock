"use server";

import { signIn } from "@/auth";
import { AuthError } from "next-auth";
import { Result, err, ok, authorizationError, internalError } from "@/shared/lib/result";
import { Locale } from "@/shared/lib/i18n/i18n-config";

/**
 * Inicia sesión con credenciales (Email/Password).
 * Implementa el Result Pattern para un manejo de errores robusto en la UI.
 */
export async function loginWithCredentials(
  prevState: any,
  formData: FormData
): Promise<Result<{ success: boolean }>> {
  const lang = formData.get("lang")?.toString() || "es";
  
  try {
    // 1. Extraemos los datos del formulario
    const email = formData.get("email")?.toString();
    const password = formData.get("password")?.toString();

    if (!email || !password) {
      return err(authorizationError("Email y contraseña son requeridos."));
    }

    // 2. Intentamos iniciar sesión con NextAuth
    // Pasamos redirectTo explícito para evitar loops con el middleware
    await signIn("credentials", {
      email,
      password,
      redirectTo: `/${lang}`,
    });

    return ok({ success: true });

  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return err(authorizationError("Email o contraseña incorrectos."));
        case "CallbackRouteError":
          return err(authorizationError("Error de validación o usuario no encontrado."));
        default:
          return err(internalError("Ocurrió un error inesperado al iniciar sesión."));
      }
    }

    // CRÍTICO: Next.js usa errores para manejar redirecciones (redirect()).
    // Si no relanzamos el error de redirección, la navegación se rompe.
    throw error;
  }
}

/**
 * Inicia sesión con Google.
 */
export async function loginWithGoogle() {
  await signIn("google");
}

/**
 * Inicia sesión con GitHub.
 */
export async function loginWithGithub() {
  await signIn("github");
}
