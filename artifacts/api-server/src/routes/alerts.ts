import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, priceAlertsTable } from "@workspace/db";
import {
  ListPriceAlertsQueryParams,
  CreatePriceAlertBody,
  UpdatePriceAlertBody,
} from "@workspace/api-zod";

const router = Router();

const toResponse = (a: typeof priceAlertsTable.$inferSelect) => ({
  id: a.id,
  productName: a.productName,
  productUrl: a.productUrl,
  storeName: a.storeName,
  storeId: a.storeId,
  currentPrice: a.currentPrice,
  targetPrice: a.targetPrice,
  originalPrice: a.originalPrice,
  imageUrl: a.imageUrl,
  isTriggered: a.isTriggered,
  isActive: a.isActive,
  triggeredAt: a.triggeredAt?.toISOString() ?? null,
  notes: a.notes,
  createdAt: a.createdAt.toISOString(),
  updatedAt: a.updatedAt.toISOString(),
});

router.get("/alerts", async (req, res): Promise<void> => {
  const parsed = ListPriceAlertsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const conditions = [];
  if (parsed.data.isActive !== undefined)
    conditions.push(eq(priceAlertsTable.isActive, parsed.data.isActive));
  if (parsed.data.isTriggered !== undefined)
    conditions.push(eq(priceAlertsTable.isTriggered, parsed.data.isTriggered));

  const alerts = await db
    .select()
    .from(priceAlertsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(priceAlertsTable.createdAt)
    .limit(200);

  res.json(alerts.map(toResponse));
});

router.post("/alerts", async (req, res): Promise<void> => {
  const parsed = CreatePriceAlertBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const d = parsed.data;
  const [alert] = await db
    .insert(priceAlertsTable)
    .values({
      productName: d.productName,
      productUrl: d.productUrl ?? null,
      storeName: d.storeName ?? null,
      storeId: d.storeId ?? null,
      currentPrice: d.currentPrice ?? null,
      targetPrice: d.targetPrice,
      originalPrice: d.originalPrice ?? null,
      imageUrl: d.imageUrl ?? null,
      notes: d.notes ?? null,
    })
    .returning();

  res.status(201).json(toResponse(alert));
});

router.patch("/alerts/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = UpdatePriceAlertBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(priceAlertsTable).where(eq(priceAlertsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Alert not found" }); return; }

  const updates: Partial<typeof priceAlertsTable.$inferInsert> = {};
  const d = parsed.data;
  if (d.currentPrice !== undefined) updates.currentPrice = d.currentPrice;
  if (d.targetPrice !== undefined) updates.targetPrice = d.targetPrice;
  if (d.isActive !== undefined) updates.isActive = d.isActive;
  if (d.isTriggered !== undefined) {
    updates.isTriggered = d.isTriggered;
    if (d.isTriggered && !existing.triggeredAt) updates.triggeredAt = new Date();
  }
  if (d.notes !== undefined) updates.notes = d.notes;

  const [updated] = await db
    .update(priceAlertsTable)
    .set(updates)
    .where(eq(priceAlertsTable.id, id))
    .returning();

  res.json(toResponse(updated));
});

router.delete("/alerts/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [existing] = await db.select().from(priceAlertsTable).where(eq(priceAlertsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Alert not found" }); return; }

  await db.delete(priceAlertsTable).where(eq(priceAlertsTable.id, id));
  res.status(204).end();
});

export default router;
