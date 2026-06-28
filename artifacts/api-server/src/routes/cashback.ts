import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { db, cashbackTable } from "@workspace/db";
import {
  ListCashbackEntriesQueryParams,
  CreateCashbackEntryBody,
  UpdateCashbackEntryBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/cashback/summary", async (req, res): Promise<void> => {
  const rows = await db
    .select({
      status: cashbackTable.status,
      total: sql<string>`COALESCE(SUM(${cashbackTable.cashbackAmount}), 0)::text`,
    })
    .from(cashbackTable)
    .groupBy(cashbackTable.status);

  const map: Record<string, string> = {};
  for (const r of rows) map[r.status] = r.total;

  const totalPending = map["pending"] ?? "0";
  const totalConfirmed = map["confirmed"] ?? "0";
  const totalPaid = map["paid"] ?? "0";
  const totalCancelled = map["cancelled"] ?? "0";
  const totalEarned = (
    parseFloat(totalConfirmed) + parseFloat(totalPaid)
  ).toFixed(2);

  const [countRow] = await db
    .select({ count: sql<number>`COUNT(*)::int` })
    .from(cashbackTable);

  res.json({
    totalPending,
    totalConfirmed,
    totalPaid,
    totalCancelled,
    totalEarned,
    entryCount: countRow?.count ?? 0,
  });
});

router.get("/cashback", async (req, res): Promise<void> => {
  const parsed = ListCashbackEntriesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const entries = await db
    .select()
    .from(cashbackTable)
    .where(
      parsed.data.status
        ? eq(cashbackTable.status, parsed.data.status)
        : undefined
    )
    .orderBy(sql`${cashbackTable.orderDate} DESC`)
    .limit(100);

  res.json(
    entries.map((e) => ({
      id: e.id,
      storeId: e.storeId,
      storeName: e.storeName,
      dealTitle: e.dealTitle,
      orderAmount: e.orderAmount,
      cashbackPercent: e.cashbackPercent,
      cashbackAmount: e.cashbackAmount,
      status: e.status,
      orderDate: e.orderDate.toISOString(),
      expectedDate: e.expectedDate?.toISOString() ?? null,
      notes: e.notes,
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    }))
  );
});

router.post("/cashback", async (req, res): Promise<void> => {
  const parsed = CreateCashbackEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;

  const [entry] = await db
    .insert(cashbackTable)
    .values({
      storeId: data.storeId ?? null,
      storeName: data.storeName,
      dealTitle: data.dealTitle,
      orderAmount: data.orderAmount,
      cashbackPercent: data.cashbackPercent ?? null,
      cashbackAmount: data.cashbackAmount,
      status: data.status,
      orderDate: new Date(data.orderDate),
      expectedDate: data.expectedDate ? new Date(data.expectedDate) : null,
      notes: data.notes ?? null,
    })
    .returning();

  res.status(201).json({
    id: entry.id,
    storeId: entry.storeId,
    storeName: entry.storeName,
    dealTitle: entry.dealTitle,
    orderAmount: entry.orderAmount,
    cashbackPercent: entry.cashbackPercent,
    cashbackAmount: entry.cashbackAmount,
    status: entry.status,
    orderDate: entry.orderDate.toISOString(),
    expectedDate: entry.expectedDate?.toISOString() ?? null,
    notes: entry.notes,
    createdAt: entry.createdAt.toISOString(),
    updatedAt: entry.updatedAt.toISOString(),
  });
});

router.patch("/cashback/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateCashbackEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(cashbackTable)
    .where(eq(cashbackTable.id, id));

  if (!existing) {
    res.status(404).json({ error: "Entry not found" });
    return;
  }

  const updates: Partial<typeof cashbackTable.$inferInsert> = {};
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.notes !== undefined) updates.notes = parsed.data.notes;
  if (parsed.data.expectedDate !== undefined)
    updates.expectedDate = new Date(parsed.data.expectedDate);

  const [updated] = await db
    .update(cashbackTable)
    .set(updates)
    .where(eq(cashbackTable.id, id))
    .returning();

  res.json({
    id: updated.id,
    storeId: updated.storeId,
    storeName: updated.storeName,
    dealTitle: updated.dealTitle,
    orderAmount: updated.orderAmount,
    cashbackPercent: updated.cashbackPercent,
    cashbackAmount: updated.cashbackAmount,
    status: updated.status,
    orderDate: updated.orderDate.toISOString(),
    expectedDate: updated.expectedDate?.toISOString() ?? null,
    notes: updated.notes,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  });
});

router.delete("/cashback/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [existing] = await db
    .select()
    .from(cashbackTable)
    .where(eq(cashbackTable.id, id));

  if (!existing) {
    res.status(404).json({ error: "Entry not found" });
    return;
  }

  await db.delete(cashbackTable).where(eq(cashbackTable.id, id));
  res.status(204).end();
});

export default router;
