import { pgTable, text, timestamp, integer, jsonb, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const eventsTable = pgTable("events", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull(), // Académico | Cultural | Deportivo | Social | Administrativo
  eventDate: date("event_date", { mode: "string" }).notNull(),
  prepDeadline: date("prep_deadline", { mode: "string" }).notNull(),
  status: text("status").notNull().default("Pendiente"), // Pendiente | En Proceso | Completado | Urgente
  progressPercentage: integer("progress_percentage").notNull().default(0),
  description: text("description"),
  leaderTeacher: text("leader_teacher").notNull(),
  rolesTree: jsonb("roles_tree"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEventSchema = createInsertSchema(eventsTable).omit({ createdAt: true });
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof eventsTable.$inferSelect;
