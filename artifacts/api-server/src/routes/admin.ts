import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, dealsTable, storesTable, categoriesTable, usersTable } from "@workspace/db";
import { requireAdmin } from "../lib/auth.js";

const router = Router();

router.use("/admin", requireAdmin);

async function enrichAdminDeal(deal: typeof dealsTable.$inferSelect) {
  let storeName: string | null = null;
  let storeSlug: string | null = null;
  let categoryName: string | null = null;
  let categorySlug: string | null = null;
  let submitterUsername: string | null = null;

  if (deal.storeId) {
    const [store] = await db.select().from(storesTable).where(eq(storesTable.id, deal.storeId));
    if (store) { storeName = store.name; storeSlug = store.slug; }
  }
  if (deal.categoryId) {
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, deal.categoryId));
    if (cat) { categoryName = cat.name; categorySlug = cat.slug; }
  }
  if (deal.submittedBy) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, deal.submittedBy));
    if (user) submitterUsername = user.username;
  }

  return {
    id: deal.id,
    title: deal.title,
    slug: deal.slug,
    description: deal.description ?? null,
    url: deal.url ?? null,
    couponCode: deal.couponCode ?? null,
    offerType: deal.offerType ?? null,
    dealPrice: deal.dealPrice ? parseFloat(deal.dealPrice) : null,
    mrp: deal.mrp ? parseFloat(deal.mrp) : null,
    discountPercent: deal.discountPercent ?? null,
    upvotes: deal.upvotes,
    downvotes: deal.downvotes,
    hotness: parseFloat(deal.hotness ?? "0"),
    commentsCount: deal.commentsCount,
    isExpired: deal.isExpired,
    status: deal.status,
    submittedBy: deal.submittedBy ?? null,
    submitterUsername,
    storeId: deal.storeId ?? null,
    storeName,
    storeSlug,
    categoryId: deal.categoryId ?? null,
    categoryName,
    categorySlug,
    createdAt: deal.createdAt.toISOString(),
  };
}

// List all deals for admin (with optional status filter)
router.get("/admin/deals", async (req, res): Promise<void> => {
  const status = req.query.status as string | undefined;

  const rawDeals = await db
    .select()
    .from(dealsTable)
    .where(status ? eq(dealsTable.status, status) : undefined)
    .orderBy(desc(dealsTable.createdAt))
    .limit(100);

  const deals = await Promise.all(rawDeals.map(enrichAdminDeal));
  res.json(deals);
});

// Approve or reject a deal
router.patch("/admin/deals/:id/status", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { status } = req.body as { status?: string };
  if (!status || !["approved", "rejected", "pending"].includes(status)) {
    res.status(400).json({ error: "status must be 'approved', 'rejected', or 'pending'" });
    return;
  }

  const [existing] = await db.select().from(dealsTable).where(eq(dealsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Deal not found" }); return; }

  const [updated] = await db
    .update(dealsTable)
    .set({ status })
    .where(eq(dealsTable.id, id))
    .returning();

  res.json(await enrichAdminDeal(updated));
});

// List all users
router.get("/admin/users", async (req, res): Promise<void> => {
  const users = await db
    .select({ id: usersTable.id, username: usersTable.username, email: usersTable.email, role: usersTable.role, createdAt: usersTable.createdAt })
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt));

  res.json(users.map(u => ({ ...u, createdAt: u.createdAt.toISOString() })));
});

// Update user role
router.patch("/admin/users/:id/role", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { role } = req.body as { role?: string };
  if (!role || !["admin", "user"].includes(role)) {
    res.status(400).json({ error: "role must be 'admin' or 'user'" });
    return;
  }

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!existing) { res.status(404).json({ error: "User not found" }); return; }

  const [updated] = await db
    .update(usersTable)
    .set({ role })
    .where(eq(usersTable.id, id))
    .returning();

  res.json({
    id: updated.id,
    username: updated.username,
    email: updated.email,
    role: updated.role,
    createdAt: updated.createdAt.toISOString(),
  });
});

export default router;
