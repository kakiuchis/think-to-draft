import { pgTable, text, timestamp, pgEnum, jsonb } from "drizzle-orm/pg-core";

export const statusEnum = pgEnum("status", [
  "未着手",
  "思考中",
  "構成済み",
  "フィードバック済み",
  "完了",
]);

export const documentTypeEnum = pgEnum("document_type", [
  "proposal",
]);

// answers JSONB 型
export interface AnswersJson {
  q1: string;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  q6: string;
}

// chapters JSONB 型
export interface ChapterJson {
  id: string;
  order: number;
  title: string;
  content: string;
  isEnabled: boolean;
}

// feedbacks JSONB 型
export interface FeedbackJson {
  id: string;
  category: string;
  content: string;
  order: number;
  questionKey?: string;
}

export const cases = pgTable("cases", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text("title").notNull().default("新規案件"),
  status: statusEnum("status").notNull().default("未着手"),
  documentType: documentTypeEnum("document_type").notNull().default("proposal"),
  answers: jsonb("answers").$type<AnswersJson>().notNull().default({ q1: "", q2: "", q3: "", q4: "", q5: "", q6: "" }),
  chapters: jsonb("chapters").$type<ChapterJson[]>().notNull().default([]),
  feedbacks: jsonb("feedbacks").$type<FeedbackJson[]>().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Case = typeof cases.$inferSelect;
export type NewCase = typeof cases.$inferInsert;
