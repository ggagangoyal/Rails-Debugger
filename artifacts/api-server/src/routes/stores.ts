import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, storesTable, dealsTable, categoriesTable } from "@workspace/db";
import {
  GetStoreParams,
  ListStoresResponse,
  GetStoreResponse,
} from "@workspace/api-zod";

const router = Router();

async function enrichDeal(deal: typeof dealsTable.$inferSelect) {
  let categoryName: string | null = null;
  let categorySlug: string | null = null;

  if (deal.categoryId) {
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, deal.categoryId));
    if (cat) {
      categoryName = cat.name;
      categorySlug = cat.slug;
    }
  }

  return {
    id: deal.id,
    title: deal.title,
    slug: deal.slug,
    description: deal.description ?? null,
    url: deal.url ?? null,
    imageUrl: deal.imageUrl ?? null,
    couponCode: deal.couponCode ?? null,
    offerType: deal.offerType ?? null,
    dealPrice: deal.dealPrice ? parseFloat(deal.dealPrice) : null,
    mrp: deal.mrp ? parseFloat(deal.mrp) : null,
    salePrice: deal.salePrice ? parseFloat(deal.salePrice) : null,
    discountPercent: deal.discountPercent ?? null,
    endDate: deal.endDate ? deal.endDate.toISOString() : null,
    upvotes: deal.upvotes,
    downvotes: deal.downvotes,
    hotness: parseFloat(deal.hotness ?? "0"),
    commentsCount: deal.commentsCount,
    isExpired: deal.isExpired,
    storeId: deal.storeId ?? null,
    storeName: null as string | null,
    storeSlug: null as string | null,
    storeLogoUrl: null as string | null,
    categoryId: deal.categoryId ?? null,
    categoryName,
    categorySlug,
    createdAt: deal.createdAt.toISOString(),
  };
}

router.get("/stores", async (req, res): Promise<void> => {
  const stores = await db.select().from(storesTable).orderBy(storesTable.name);
  res.json(ListStoresResponse.parse(
    stores.map(s => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      logoUrl: s.logoUrl ?? null,
      websiteUrl: s.websiteUrl ?? null,
      description: s.description ?? null,
      dealsCount: s.dealsCount,
    }))
  ));
});

router.get("/stores/:slug", async (req, res): Promise<void> => {
  const params = GetStoreParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [store] = await db.select().from(storesTable).where(eq(storesTable.slug, params.data.slug));
  if (!store) {
    res.status(404).json({ error: "Store not found" });
    return;
  }

  const rawDeals = await db.select().from(dealsTable)
    .where(eq(dealsTable.storeId, store.id))
    .orderBy(dealsTable.hotness)
    .limit(20);

  const deals = await Promise.all(rawDeals.map(d => enrichDeal(d).then(ed => ({ ...ed, storeName: store.name, storeSlug: store.slug, storeLogoUrl: store.logoUrl ?? null }))));

  res.json(GetStoreResponse.parse({
    id: store.id,
    name: store.name,
    slug: store.slug,
    logoUrl: store.logoUrl ?? null,
    websiteUrl: store.websiteUrl ?? null,
    description: store.description ?? null,
    dealsCount: store.dealsCount,
    deals,
  }));
});

export default router;
