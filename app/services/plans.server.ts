import { nanoid } from "nanoid";
import type { Dialect } from "~/lib/parsers/types";

export const MAX_RAW_TEXT_BYTES = 200_000;

export interface SavedPlan {
  rawText: string;
  dialect: Dialect;
  createdAt: string;
}

interface PlanRow {
  raw_text: string;
  dialect: string;
  created_at: string;
}

export async function savePlan(db: D1Database, input: { rawText: string; dialect: Dialect }): Promise<string> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const id = nanoid(10);
    try {
      await db
        .prepare("INSERT INTO plans (id, raw_text, dialect) VALUES (?, ?, ?)")
        .bind(id, input.rawText, input.dialect)
        .run();
      return id;
    } catch (error) {
      const isUniqueViolation = error instanceof Error && /unique/i.test(error.message);
      if (!isUniqueViolation || attempt === 1) throw error;
    }
  }
  throw new Error("Failed to save plan after retrying a colliding id");
}

export async function getPlan(db: D1Database, id: string): Promise<SavedPlan | null> {
  const row = await db
    .prepare("SELECT raw_text, dialect, created_at FROM plans WHERE id = ?")
    .bind(id)
    .first<PlanRow>();

  if (!row) return null;

  return {
    rawText: row.raw_text,
    dialect: row.dialect as Dialect,
    createdAt: row.created_at,
  };
}
