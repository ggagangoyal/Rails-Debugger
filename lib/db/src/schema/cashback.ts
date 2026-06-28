import { pgTable, text, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const cashbackTable = pgTable("cashback_entries", {
  id: serial("id").primaryKey(),
  storeId: integer("store_id"),
  storeName: text("store_name").notNull(),
  dealTitle: text("deal_title").notNull(),
  orderAmount: numeric("order_amount", { precision: 10, scale: 2 }).notNull(),
  cashbackPercent: numeric("cashback_percent", { precision: 5, scale: 2 }),
  cashbackAmount: numeric("cashback_amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"),
  orderDate: timestamp("order_date", { withTimezone: true }).notNull(),
  expectedDate: timestamp("expected_date", { withTimezone: true }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCashbackSchema = createInsertSchema(cashbackTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCashback = z.infer<typeof insertCashbackSchema>;
export type CashbackEntry = typeof cashbackTable.$inferSelect;
