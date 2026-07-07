import { pgTable, text, integer } from "drizzle-orm/pg-core";
import { users } from "@/features/profile/schema.db";

export const invoices = pgTable("invoices", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  client: text("client").notNull(),
  date: text("date").notNull(),
  due: text("due").notNull(),
  status: text("status").$type<"Borrador" | "Enviada" | "Vencida" | "Pagada" | "Anulada">().default("Enviada").notNull(),
  amount: integer("amount").notNull(), // Almacenado en centavos (para precisión)
});
