import { Router } from "express";
import { eq, desc, ilike, or, and } from "drizzle-orm";
import { db, dealsTable, storesTable, categoriesTable } from "@workspace/db";
import {
  ListDealsQueryParams,
  CreateDealBody,
  GetDealParams,
  VoteDealParams,
  VoteDealBody,
  ListDealsResponse,
  GetDealResponse,
  VoteDealResponse,
  CreateDealResponse,
} from "@workspace/api-zod";

const router = Router();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 80);
}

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
    storeName,
    storeSlug,
    storeLogoUrl,
    categoryId: deal.categoryId ?? null,
    categoryName,
    categorySlug,
    createdAt: deal.createdAt.toISOString(),
  };
}

function computeHotness(upvotes: number, createdAt: Date): number {
  const ageHours = (Date.now() - createdAt.getTime()) / 3600000;
  return upvotes / Math.pow(ageHours + 2, 1.5);
}

router.get("/deals", async (req, res): Promise<void> => {
  const parsed = ListDealsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { sort = "hottest", storeSlug, categorySlug, q } = parsed.data;

  let storeId: number | undefined;
  let categoryId: number | undefined;

  if (storeSlug) {
    const [store] = await db.select().from(storesTable).where(eq(storesTable.slug, storeSlug));
    if (store) storeId = store.id;
  }

  if (categorySlug) {
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, categorySlug));
    if (cat) categoryId = cat.id;
  }

  const conditions = [eq(dealsTable.isExpired, false), eq(dealsTable.status, "approved")];

  if (storeId) conditions.push(eq(dealsTable.storeId, storeId));
  if (categoryId) conditions.push(eq(dealsTable.categoryId, categoryId));
  if (q) {
    conditions.push(
      or(
        ilike(dealsTable.title, `%${q}%`),
        ilike(dealsTable.description, `%${q}%`)
      )!
    );
  }

  const orderBy = sort === "newest"
    ? desc(dealsTable.createdAt)
    : sort === "top"
    ? desc(dealsTable.upvotes)
    : desc(dealsTable.hotness);

  const rawDeals = await db
    .select()
    .from(dealsTable)
    .where(and(...conditions))
    .orderBy(orderBy)
    .limit(30);

  const deals = await Promise.all(rawDeals.map(enrichDeal));
  res.json(ListDealsResponse.parse(deals));
});

router.post("/deals", async (req, res): Promise<void> => {
  const parsed = CreateDealBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const baseSlug = slugify(data.title);
  let slug = baseSlug;
  let counter = 1;
  while (true) {
    const [existing] = await db.select().from(dealsTable).where(eq(dealsTable.slug, slug));
    if (!existing) break;
    slug = `${baseSlug}-${counter++}`;
  }

  const isAdmin = req.session?.role === "admin";
  const submittedBy = req.session?.userId ?? null;

  const [deal] = await db.insert(dealsTable).values({
    title: data.title,
    slug,
    url: data.url,
    description: data.description ?? null,
    couponCode: data.couponCode ?? null,
    offerType: data.offerType ?? null,
    dealPrice: data.dealPrice?.toString() ?? null,
    mrp: data.mrp?.toString() ?? null,
    salePrice: data.salePrice?.toString() ?? null,
    storeId: data.storeId ?? null,
    categoryId: data.categoryId ?? null,
    hotness: "0",
    status: isAdmin ? "approved" : "pending",
    submittedBy,
  }).returning();

  const enriched = await enrichDeal(deal);
  res.status(201).json(CreateDealResponse.parse(enriched));
});

router.get("/deals/:slug", async (req, res): Promise<void> => {
  const params = GetDealParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deal] = await db.select().from(dealsTable).where(eq(dealsTable.slug, params.data.slug));
  if (!deal) {
    res.status(404).json({ error: "Deal not found" });
    return;
  }

  const enriched = await enrichDeal(deal);
  res.json(GetDealResponse.parse(enriched));
});

router.post("/deals/:id/vote", async (req, res): Promise<void> => {
  const params = VoteDealParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = VoteDealBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);

  const [deal] = await db.select().from(dealsTable).where(eq(dealsTable.id, id));
  if (!deal) {
    res.status(404).json({ error: "Deal not found" });
    return;
  }

  let { upvotes, downvotes } = deal;

  if (body.data.direction === "up") {
    upvotes += 1;
  } else if (body.data.direction === "down") {
    downvotes += 1;
  }

  const newHotness = computeHotness(upvotes, deal.createdAt).toString();

  await db.update(dealsTable).set({ upvotes, downvotes, hotness: newHotness }).where(eq(dealsTable.id, id));

  res.json(VoteDealResponse.parse({ upvotes, downvotes }));
});

export default router;
