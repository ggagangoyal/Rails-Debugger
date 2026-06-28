import { pgTable, text, serial, integer, boolean, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dealsTable = pgTable("deals", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  url: text("url"),
  imageUrl: text("image_url"),
  couponCode: text("coupon_code"),
  offerType: text("offer_type"),
  dealPrice: numeric("deal_price", { precision: 10, scale: 2 }),
  mrp: numeric("mrp", { precision: 10, scale: 2 }),
  salePrice: numeric("sale_price", { precision: 10, scale: 2 }),
  discountPercent: text("discount_percent"),
  endDate: timestamp("end_date", { withTimezone: true }),
  upvotes: integer("upvotes").notNull().default(0),
  downvotes: integer("downvotes").notNull().default(0),
  hotness: numeric("hotness", { precision: 20, scale: 10 }).notNull().default("0"),
  commentsCount: integer("comments_count").notNull().default(0),
  isExpired: boolean("is_expired").notNull().default(false),
  status: text("status").notNull().default("approved"),
  submittedBy: integer("submitted_by"),
  storeId: integer("store_id"),
  categoryId: integer("category_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDealSchema = createInsertSchema(dealsTable).omit({ id: true, createdAt: true, updatedAt: true, hotness: true, upvotes: true, downvotes: true, commentsCount: true });
export type InsertDeal = z.infer<typeof insertDealSchema>;
export type Deal = typeof dealsTable.$inferSelect;
