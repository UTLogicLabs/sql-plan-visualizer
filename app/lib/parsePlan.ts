import type { Dialect, ParseResult } from "~/lib/parsers/types";
import { PlanParseError } from "~/lib/parsers/types";
import { parsePostgresPlan } from "~/lib/parsers/postgres";
import { parseSqlitePlan } from "~/lib/parsers/sqlite";

export type DialectOption = Dialect | "auto";

function looksLikePostgres(text: string): boolean {
  return /\(cost=/.test(text);
}

function looksLikeSqlite(text: string): boolean {
  return /^\s*QUERY PLAN\s*$/im.test(text) || /\bSCAN TABLE\b|\bSEARCH TABLE\b/.test(text) || /\|--|`--/.test(text);
}

export function parsePlan(text: string, dialect: DialectOption): ParseResult {
  if (dialect === "postgres") return parsePostgresPlan(text);
  if (dialect === "sqlite") return parseSqlitePlan(text);

  if (looksLikePostgres(text)) return parsePostgresPlan(text);
  if (looksLikeSqlite(text)) return parseSqlitePlan(text);

  try {
    return parsePostgresPlan(text);
  } catch (postgresError) {
    try {
      return parseSqlitePlan(text);
    } catch {
      throw new PlanParseError(
        postgresError instanceof Error
          ? `Couldn't detect a Postgres or SQLite plan format. ${postgresError.message}.`
          : "Couldn't detect a Postgres or SQLite plan format."
      );
    }
  }
}
