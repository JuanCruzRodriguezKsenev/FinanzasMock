import { pgTable, text, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { users } from "@/features/profile/schema.db";

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  number: text("number").notNull(),
  type: text("type").notNull(),
  typeVariant: text("type_variant").$type<"primary" | "success" | "warning">().default("primary").notNull(),
  institution: text("institution").notNull(),
  balance: integer("balance").default(0).notNull(), // Centavos (para precisión aritmética)
  currency: text("currency").default("ARS").notNull(),
  bankLogoBg: text("bank_logo_bg").notNull(),
  bankLogoContent: text("bank_logo_content").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const cards = pgTable("cards", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  type: text("type").$type<"debit" | "credit">().notNull(),
  network: text("network").$type<"visa" | "mastercard" | "amex" | "other">().default("visa").notNull(),
  label: text("label"),
  lastFour: text("last_four"),
  limit: integer("limit").default(0),
  currentBalance: integer("current_balance").default(0),
  closingDay: integer("closing_day"),
  dueDay: integer("due_day"),
  autoDebit: boolean("auto_debit").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

