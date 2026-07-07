import { pgTable, text, boolean } from "drizzle-orm/pg-core";
import { users } from "@/features/profile/schema.db";

export const integrations = pgTable("integrations", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  icon: text("icon").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  connected: boolean("connected").default(false).notNull(),
  status: text("status").default("Desconectado").notNull(),
});
