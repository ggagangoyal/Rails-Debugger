import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, dealsTable, storesTable, categoriesTable } from "@workspace/db";
import { requireAuth } from "../lib/auth.js";

const router = Router();

router.get("/my-deals", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session.userId!;

  const rawDeals = await db
    .select()
    .from(dealsTable)
    .where(eq(dealsTable.submittedBy, userId))
    .orderBy(desc(dealsTable.createdAt))
    .limit(100);

  const deals = await Promise.all(
    rawDeals.map(async (deal) => {
      let storeName: string | null = null;
      let categoryName: string | null = null;

      if (deal.storeId) {
        const [store] = await db.select().from(storesTable).where(eq(storesTable.id, deal.storeId));
        if (store) storeName = store.name;
      }
      if (deal.categoryId) {
        const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, deal.categoryId));
        if (cat) categoryName = cat.name;
      }

      return {
        id: deal.id,
        title: deal.title,
        slug: deal.slug,
        status: deal.status,
        url: deal.url ?? null,
        couponCode: deal.couponCode ?? null,
        dealPrice: deal.dealPrice ? parseFloat(deal.dealPrice) : null,
        storeName,
        categoryName,
        createdAt: deal.createdAt.toISOString(),
      };
    })
  );

  res.json(deals);
});

export default router;
