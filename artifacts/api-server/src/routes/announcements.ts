import { Router, type IRouter } from "express";
import { db, announcementsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateAnnouncementBody,
  UpdateAnnouncementBody,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

// GET /announcements
router.get("/announcements", async (req, res): Promise<void> => {
  const announcements = await db
    .select()
    .from(announcementsTable)
    .orderBy(announcementsTable.createdAt);

  res.json(announcements);
});

// POST /announcements
router.post("/announcements", async (req, res): Promise<void> => {
  const parsed = CreateAnnouncementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const data = parsed.data;
  const id = randomUUID();

  const [created] = await db
    .insert(announcementsTable)
    .values({
      id,
      title: data.title,
      content: data.content ?? null,
      category: data.category,
      date: data.date ?? today,
      author: data.author,
      readBy: [],
    })
    .returning();

  res.status(201).json(created);
});

// PATCH /announcements/:id
router.patch("/announcements/:id", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = UpdateAnnouncementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  const d = parsed.data;
  if (d.title !== undefined) updateData.title = d.title;
  if (d.content !== undefined) updateData.content = d.content;
  if (d.category !== undefined) updateData.category = d.category;
  if (d.date !== undefined) updateData.date = d.date;

  const [updated] = await db
    .update(announcementsTable)
    .set(updateData)
    .where(eq(announcementsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Announcement not found" });
    return;
  }

  res.json(updated);
});

// DELETE /announcements/:id
router.delete("/announcements/:id", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  await db.delete(announcementsTable).where(eq(announcementsTable.id, id));
  res.status(204).send();
});

// POST /announcements/:id/read
router.post("/announcements/:id/read", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const [ann] = await db
    .select()
    .from(announcementsTable)
    .where(eq(announcementsTable.id, id));

  if (!ann) {
    res.status(404).json({ error: "Announcement not found" });
    return;
  }

  const currentUserId = "usr_01"; // current user
  const readBy = ann.readBy ?? [];
  if (!readBy.includes(currentUserId)) {
    readBy.push(currentUserId);
  }

  const [updated] = await db
    .update(announcementsTable)
    .set({ readBy })
    .where(eq(announcementsTable.id, id))
    .returning();

  res.json(updated);
});

export default router;
