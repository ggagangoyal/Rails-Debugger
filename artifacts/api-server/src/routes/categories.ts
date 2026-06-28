import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, categoriesTable, dealsTable, storesTable } from "@workspace/db";
import {
  GetCategoryParams,
  ListCategoriesResponse,
  GetCategoryResponse,
} from "@workspace/api-zod";

const router = Router();

async function enrichDeal(deal: typeof dealsTable.$inferSelect) {
  let storeName: string | null = null;
  let storeSlug: string | null = null;
  let storeLogoUrl: string | null = null;

  if (deal.storeId) {
    const [store] = await db.select().from(storesTable).where(eq(storesTable.id, deal.storeId));
    if (store) {
      storeName = store.name;
      storeSlug = store.slug;
      storeLogoUrl = store.logoUrl ?? null;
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
    storeName,
    storeSlug,
    storeLogoUrl,
    categoryId: deal.categoryId ?? null,
    categoryName: null as string | null,
    categorySlug: null as string | null,
    createdAt: deal.createdAt.toISOString(),
  };
}

router.get("/categories", async (req, res): Promise<void> => {
  const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
  res.json(ListCategoriesResponse.parse(
    categories.map(c => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      iconUrl: c.iconUrl ?? null,
      description: c.description ?? null,
      dealsCount: c.dealsCount,
    }))
  ));
});

router.get("/categories/:slug", async (req, res): Promise<void> => {
  const params = GetCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, params.data.slug));
  if (!cat) {
    res.status(404).json({ error: "Category not found" });
    return;
  }

  const rawDeals = await db.select().from(dealsTable)
    .where(eq(dealsTable.categoryId, cat.id))
    .orderBy(dealsTable.hotness)
    .limit(20);

  const deals = await Promise.all(rawDeals.map(d => enrichDeal(d).then(ed => ({ ...ed, categoryName: cat.name, categorySlug: cat.slug }))));

  res.json(GetCategoryResponse.parse({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    iconUrl: cat.iconUrl ?? null,
    description: cat.description ?? null,
    dealsCount: cat.dealsCount,
    deals,
  }));
});

export default router;
