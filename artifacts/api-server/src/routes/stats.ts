import { Router } from "express";
import { eq, count, desc } from "drizzle-orm";
import { db, dealsTable, storesTable, categoriesTable } from "@workspace/db";
import { GetStatsResponse } from "@workspace/api-zod";

const router = Router();

async function enrichDeal(deal: typeof dealsTable.$inferSelect) {
  let storeName: string | null = null;
  let storeSlug: string | null = null;
  let storeLogoUrl: string | null = null;
  if (deal.storeId) {
    const [store] = await db.select().from(storesTable).where(eq(storesTable.id, deal.storeId));
    if (store) { storeName = store.name; storeSlug = store.slug; storeLogoUrl = store.logoUrl ?? null; }
  }
  let categoryName: string | null = null;
  let categorySlug: string | null = null;
  if (deal.categoryId) {
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, deal.categoryId));
    if (cat) { categoryName = cat.name; categorySlug = cat.slug; }
  }
  return {
    id: deal.id, title: deal.title, slug: deal.slug,
    description: deal.description ?? null, url: deal.url ?? null, imageUrl: deal.imageUrl ?? null,
    couponCode: deal.couponCode ?? null, offerType: deal.offerType ?? null,
    dealPrice: deal.dealPrice ? parseFloat(deal.dealPrice) : null,
    mrp: deal.mrp ? parseFloat(deal.mrp) : null,
    salePrice: deal.salePrice ? parseFloat(deal.salePrice) : null,
    discountPercent: deal.discountPercent ?? null,
    endDate: deal.endDate ? deal.endDate.toISOString() : null,
    upvotes: deal.upvotes, downvotes: deal.downvotes,
    hotness: parseFloat(deal.hotness ?? "0"),
    commentsCount: deal.commentsCount, isExpired: deal.isExpired,
    storeId: deal.storeId ?? null, storeName, storeSlug, storeLogoUrl,
    categoryId: deal.categoryId ?? null, categoryName, categorySlug,
    createdAt: deal.createdAt.toISOString(),
  };
}

router.get("/stats", async (req, res): Promise<void> => {
  const [[{ total: totalDeals }], [{ total: totalStores }], [{ total: totalCategories }], [{ total: expiredDeals }]] = await Promise.all([
    db.select({ total: count() }).from(dealsTable),
    db.select({ total: count() }).from(storesTable),
    db.select({ total: count() }).from(categoriesTable),
    db.select({ total: count() }).from(dealsTable).where(eq(dealsTable.isExpired, true)),
  ]);

  const [rawHot, rawRecent] = await Promise.all([
    db.select().from(dealsTable).where(eq(dealsTable.isExpired, false)).orderBy(desc(dealsTable.hotness)).limit(5),
    db.select().from(dealsTable).where(eq(dealsTable.isExpired, false)).orderBy(desc(dealsTable.createdAt)).limit(5),
  ]);

  const [hotDeals, recentDeals] = await Promise.all([
    Promise.all(rawHot.map(enrichDeal)),
    Promise.all(rawRecent.map(enrichDeal)),
  ]);

  res.json(GetStatsResponse.parse({
    totalDeals: Number(totalDeals),
    totalStores: Number(totalStores),
    totalCategories: Number(totalCategories),
    expiredDeals: Number(expiredDeals),
    hotDeals,
    recentDeals,
  }));
});

export default router;
