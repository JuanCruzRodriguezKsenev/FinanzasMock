import { pgTable, text, integer, boolean } from "drizzle-orm/pg-core";
import { users } from "@/features/profile/schema.db";

export const widgets = pgTable("widgets", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  gridW: integer("grid_w").notNull(),
  gridH: integer("grid_h").notNull(),
  order: integer("order").notNull(),
  visible: boolean("visible").default(true).notNull(),
});
