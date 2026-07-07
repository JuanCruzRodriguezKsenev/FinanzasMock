import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { users } from "@/features/profile/schema.db";
import { accounts } from "@/features/accounts/schema.db";

export const transactions = pgTable("transactions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
  description: text("description").notNull(),
  subDescription: text("sub_description").notNull(),
  category: text("category").notNull(),
  categoryIcon: text("category_icon").notNull(),
  categoryIconBg: text("category_icon_bg").notNull(),
  categoryIconColor: text("category_icon_color").notNull(),
  type: text("type").$type<"income" | "expense" | "transfer">().notNull(),
  typeLabel: text("type_label").notNull(),
  amount: integer("amount").notNull(), // Centavos
  paymentMethod: text("payment_method").notNull(),
  paymentMethodSub: text("payment_method_sub"),
  logoBg: text("logo_bg").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
