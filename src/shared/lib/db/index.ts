import { neon, neonConfig, Pool, Client } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleServerless } from "drizzle-orm/neon-serverless";
import { cookies } from "next/headers";
import * as schema from "./schema";
import { logger } from "@/shared/lib/logger";
import { sql } from "drizzle-orm";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

// Si DATABASE_URL no está definida localmente, usamos un dummy con el formato de Neon Postgres esperado por el parser del driver.
const primaryUrl = process.env.DATABASE_URL || "postgresql://dummy_user:dummy_pass@dummy-host.neon.tech/dummy_db?sslmode=require";
const replicaUrl = process.env.DATABASE_READ_ONLY_URL || primaryUrl;

// neon-http: consultas rápidas sin transacciones (HTTP Pool)
const sqlPrimary = neon(primaryUrl);
const sqlReplica  = neon(replicaUrl);

export const db     = drizzleHttp(sqlPrimary, { schema });
export const dbRead = drizzleHttp(sqlReplica,  { schema });

// neon-serverless: Pool WebSocket para flujos continuos y RLS
const pool = new Pool({ connectionString: primaryUrl });
export const dbPool = drizzleServerless(pool, { schema });

/**
 * Registra una marca temporal en cookies tras escribir datos.
 * Utilizado para la protección Read-After-Write.
 */
export async function markLastWrite() {
  try {
    const cookieStore = await cookies();
    cookieStore.set("last_write_at", Date.now().toString(), {
      maxAge: 5,
      httpOnly: true,
      secure: true,
      sameSite: "strict",
    });
  } catch (err) {
    // Falla silenciosamente en entornos que no soportan cabeceras de respuesta (como scripts de node)
  }
}

/**
 * withRLS: Transacciones con políticas de seguridad Row Level Security.
 * Evita mutar variables de módulo globales para datos de request.
 */
export async function withRLS<T>(
  userId: string,
  txHandler: (tx: any) => Promise<T>,
  options: { mode: "read" | "write" } = { mode: "write" }
): Promise<T> {
  if (!userId) {
    logger.error({ event: "rls_violation" }, "Falta el userId para establecer contexto RLS.");
    throw new Error("SECURITY_ABORT: Acceso denegado.");
  }

  let selectedMode = options.mode;

  // Protección Read-After-Write: Si hay una escritura reciente, forzar lectura en nodo Primario
  if (selectedMode === "read") {
    try {
      const cookieStore = await cookies();
      const lastWrite = cookieStore.get("last_write_at")?.value;
      if (lastWrite) {
        const msSinceWrite = Date.now() - parseInt(lastWrite);
        if (msSinceWrite < 5000) {
          selectedMode = "write";
          logger.info({ userId: "[REDACTED]", msSinceWrite }, "Forzando nodo primario por escritura reciente.");
        }
      }
    } catch (err) {
      // Ignorar fallo de lectura de cookies en entornos que no sean HTTP (como scripts locales)
    }
  }

  // Ejecución en la réplica o primario según el modo
  const currentDb = selectedMode === "write" ? dbPool : drizzleServerless(new Pool({ connectionString: replicaUrl }), { schema });

  return await currentDb.transaction(async (tx) => {
    try {
      await tx.execute(
        sql`SELECT set_config('app.current_user_id', ${userId}, true)`
      );
      return await txHandler(tx);
    } catch (error: any) {
      logger.error({ event: "db_transaction_error", error: error.message });
      throw error;
    }
  });
}

/**
 * withTransaction: Transacciones atómicas via WebSocket.
 */
export async function withTransaction<T>(
  handler: (tx: any) => Promise<T>
): Promise<T> {
  const client = new Client(primaryUrl);
  await client.connect();
  const dbClient = drizzleServerless(client, { schema });
  try {
    const result = await dbClient.transaction(handler);
    await markLastWrite();
    return result;
  } finally {
    await client.end();
  }
}
