import { pgTable, text, integer, doublePrecision } from "drizzle-orm/pg-core";
import { users } from "@/features/profile/schema.db";

export const investmentAssets = pgTable("investment_assets", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  ticker: text("ticker").notNull(),
  type: text("type").notNull(),
  typeKey: text("type_key").notNull(),
  quantity: doublePrecision("quantity"), // Cantidad de activos (ej. 0.5 BTC)
  currentValue: integer("current_value").notNull(), // Centavos
  averageCost: integer("average_cost").notNull(),  // Centavos
  averagePrice: integer("average_price"),          // Centavos
  currentPrice: integer("current_price"),          // Centavos
  gain: integer("gain").notNull(),                  // Centavos
  performance: doublePrecision("performance"),     // Porcentaje (%)
  logoBg: text("logo_bg").notNull(),
});

export const investmentPortfolios = pgTable("investment_portfolios", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  value: integer("value").notNull(),           // Centavos
  performance: doublePrecision("performance"), // Porcentaje (%)
  sparkData: integer("spark_data").array().notNull(), // Historial de valores enteros
});
