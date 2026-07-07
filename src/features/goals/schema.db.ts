import { pgTable, text, integer } from "drizzle-orm/pg-core";
import { users } from "@/features/profile/schema.db";

export const goals = pgTable("goals", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  current: integer("current").default(0).notNull(), // Centavos
  total: integer("total").notNull(),                // Centavos
  color: text("color").notNull(),
  tag: text("tag").notNull(),
  date: text("date").notNull(),
  emoji: text("emoji").default("🎯").notNull(),
});
