import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const cardTypeSchema = z.enum(["basic", "cloze"]);
export type CardType = z.infer<typeof cardTypeSchema>;

export const flashCardSchema = z.object({
  question: z.string(),
  answer: z.string(),
});
export type FlashCard = z.infer<typeof flashCardSchema>;

export const generateApkgRequestSchema = z.object({
  deckName: z.string().min(1).default("Anki Deck"),
  cardType: z.enum(["basic", "cloze"]),
  cards: z.array(flashCardSchema).min(1),
  originalTexts: z.array(z.string()).optional(),
});
export type GenerateApkgRequest = z.infer<typeof generateApkgRequestSchema>;

export const exportTxtRequestSchema = z.object({
  cards: z.array(flashCardSchema).min(1),
  cardType: z.enum(["basic", "cloze"]),
  separator: z.string().default("|"),
});
export type ExportTxtRequest = z.infer<typeof exportTxtRequestSchema>;

export const parseTextResponseSchema = z.object({
  text: z.string(),
});
export type ParseTextResponse = z.infer<typeof parseTextResponseSchema>;
