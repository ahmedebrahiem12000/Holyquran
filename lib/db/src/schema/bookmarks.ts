import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

/**
 * Quran bookmarks — stores a user's saved ayah positions.
 * No auth in v1: keyed by a client-generated device_id string.
 */
export const bookmarksTable = pgTable("bookmarks", {
  id:           serial("id").primaryKey(),
  deviceId:     text("device_id").notNull(),
  surahNumber:  integer("surah_number").notNull(),
  ayahNumber:   integer("ayah_number").notNull(),
  note:         text("note"),
  createdAt:    timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertBookmarkSchema = createInsertSchema(bookmarksTable).omit({ id: true, createdAt: true });
export const selectBookmarkSchema = createSelectSchema(bookmarksTable);

export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;
export type Bookmark       = z.infer<typeof selectBookmarkSchema>;
