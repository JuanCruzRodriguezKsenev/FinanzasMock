import { pgTable, text, integer } from "drizzle-orm/pg-core";
import { users } from "@/features/profile/schema.db";

export const budgets = pgTable("budgets", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  used: integer("used").default(0).notNull(), // Centavos
  limit: integer("limit").notNull(),          // Centavos
  color: text("color").notNull(),
});
