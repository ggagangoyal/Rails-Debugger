import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, commentsTable, dealsTable } from "@workspace/db";
import {
  ListCommentsQueryParams,
  CreateCommentBody,
  ListCommentsResponse,
  CreateCommentResponse,
} from "@workspace/api-zod";

const router = Router();

router.get("/comments", async (req, res): Promise<void> => {
  const parsed = ListCommentsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const comments = await db.select().from(commentsTable)
    .where(eq(commentsTable.dealId, parsed.data.dealId))
    .orderBy(commentsTable.createdAt)
    .limit(50);

  res.json(ListCommentsResponse.parse(
    comments.map(c => ({
      id: c.id,
      dealId: c.dealId,
      authorName: c.authorName,
      content: c.content,
      createdAt: c.createdAt.toISOString(),
    }))
  ));
});

router.post("/comments", async (req, res): Promise<void> => {
  const parsed = CreateCommentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [deal] = await db.select().from(dealsTable).where(eq(dealsTable.id, parsed.data.dealId));
  if (!deal) {
    res.status(404).json({ error: "Deal not found" });
    return;
  }

  const [comment] = await db.insert(commentsTable).values({
    dealId: parsed.data.dealId,
    authorName: parsed.data.authorName,
    content: parsed.data.content,
  }).returning();

  await db.update(dealsTable)
    .set({ commentsCount: deal.commentsCount + 1 })
    .where(eq(dealsTable.id, parsed.data.dealId));

  res.status(201).json(CreateCommentResponse.parse({
    id: comment.id,
    dealId: comment.dealId,
    authorName: comment.authorName,
    content: comment.content,
    createdAt: comment.createdAt.toISOString(),
  }));
});

export default router;
