import { Router, type IRouter } from "express";
import { db, eventsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListEventsQueryParams,
  CreateEventBody,
  UpdateEventBody,
  UpdateRolesTreeBody,
  GetEventPrintDataResponse,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

// GET /events
router.get("/events", async (req, res): Promise<void> => {
  const parsed = ListEventsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let query = db.select().from(eventsTable);
  const events = await query;

  let filtered = events;
  if (parsed.data.status) {
    filtered = filtered.filter((e) => e.status === parsed.data.status);
  }
  if (parsed.data.type) {
    filtered = filtered.filter((e) => e.type === parsed.data.type);
  }

  res.json(filtered);
});

// GET /events/summary — must come BEFORE /events/:id
router.get("/events/summary", async (req, res): Promise<void> => {
  const events = await db.select().from(eventsTable);

  const byStatus: Record<string, number> = {};
  const byType: Record<string, number> = {};
  let totalProgress = 0;

  for (const ev of events) {
    byStatus[ev.status] = (byStatus[ev.status] ?? 0) + 1;
    byType[ev.type] = (byType[ev.type] ?? 0) + 1;
    totalProgress += ev.progressPercentage;
  }

  const today = new Date().toISOString().slice(0, 10);
  const upcomingCount = events.filter(
    (e) => e.eventDate >= today && e.status !== "Completado",
  ).length;

  const summary = {
    total: events.length,
    byStatus,
    byType,
    avgProgress: events.length > 0 ? totalProgress / events.length : 0,
    upcomingCount,
  };

  res.json(summary);
});

// POST /events
router.post("/events", async (req, res): Promise<void> => {
  const parsed = CreateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const id = randomUUID();
  const data = parsed.data;

  const [created] = await db
    .insert(eventsTable)
    .values({
      id,
      title: data.title,
      type: data.type,
      eventDate: data.eventDate,
      prepDeadline: data.prepDeadline,
      status: data.status ?? "Pendiente",
      progressPercentage: data.progressPercentage ?? 0,
      description: data.description ?? null,
      leaderTeacher: data.leaderTeacher,
      rolesTree: null,
    })
    .returning();

  res.status(201).json(created);
});

// GET /events/:id
router.get("/events/:id", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [event] = await db
    .select()
    .from(eventsTable)
    .where(eq(eventsTable.id, id));

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json(event);
});

// PATCH /events/:id
router.patch("/events/:id", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = UpdateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  const d = parsed.data;
  if (d.title !== undefined) updateData.title = d.title;
  if (d.type !== undefined) updateData.type = d.type;
  if (d.eventDate !== undefined) updateData.eventDate = d.eventDate;
  if (d.prepDeadline !== undefined) updateData.prepDeadline = d.prepDeadline;
  if (d.status !== undefined) updateData.status = d.status;
  if (d.progressPercentage !== undefined) updateData.progressPercentage = d.progressPercentage;
  if (d.description !== undefined) updateData.description = d.description;
  if (d.leaderTeacher !== undefined) updateData.leaderTeacher = d.leaderTeacher;

  const [updated] = await db
    .update(eventsTable)
    .set(updateData)
    .where(eq(eventsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json(updated);
});

// DELETE /events/:id
router.delete("/events/:id", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  await db.delete(eventsTable).where(eq(eventsTable.id, id));
  res.status(204).send();
});

// GET /events/:id/roles-tree
router.get("/events/:id/roles-tree", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [event] = await db
    .select()
    .from(eventsTable)
    .where(eq(eventsTable.id, id));

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json(event.rolesTree ?? { id: "root", title: "Coordinador General", type: "teacher", assignee: null, children: [], subtasks: [], studentRoles: [] });
});

// PUT /events/:id/roles-tree
router.put("/events/:id/roles-tree", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = UpdateRolesTreeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(eventsTable)
    .set({ rolesTree: parsed.data.rolesTree })
    .where(eq(eventsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json(updated.rolesTree);
});

// GET /events/:id/print-data
router.get("/events/:id/print-data", async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [event] = await db
    .select()
    .from(eventsTable)
    .where(eq(eventsTable.id, id));

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  // Extract all student roles from the rolesTree
  const roleCards: { studentName: string; grade: string; role: string; teacherArea: string }[] = [];

  function extractStudentRoles(node: any, teacherArea: string) {
    if (!node) return;
    if (Array.isArray(node.studentRoles)) {
      for (const sr of node.studentRoles) {
        roleCards.push({
          studentName: sr.studentName,
          grade: sr.grade,
          role: sr.role,
          teacherArea,
        });
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        extractStudentRoles(child, child.title ?? teacherArea);
      }
    }
  }

  extractStudentRoles(event.rolesTree, event.leaderTeacher);

  const printData = {
    eventTitle: event.title,
    eventDate: event.eventDate,
    roleCards,
  };

  res.json(printData);
});

export default router;
