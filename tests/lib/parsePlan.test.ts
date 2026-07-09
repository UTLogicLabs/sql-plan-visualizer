import { readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import { parsePlan } from "~/lib/parsePlan";

function pgFixture(name: string): string {
  return readFileSync(join(__dirname, "../fixtures/postgres", name), "utf-8");
}

function sqliteFixture(name: string): string {
  return readFileSync(join(__dirname, "../fixtures/sqlite", name), "utf-8");
}

describe("parsePlan", () => {
  it("auto-detects a Postgres plan", () => {
    const result = parsePlan(pgFixture("simple-seq-scan.txt"), "auto");
    expect(result.dialect).toBe("postgres");
  });

  it("auto-detects a SQLite plan", () => {
    const result = parsePlan(sqliteFixture("scan-table.txt"), "auto");
    expect(result.dialect).toBe("sqlite");
  });

  it("honors an explicit dialect override even if it would not auto-detect", () => {
    const result = parsePlan(pgFixture("simple-seq-scan.txt"), "postgres");
    expect(result.dialect).toBe("postgres");
  });

  it("throws a combined error when neither parser can make sense of the input", () => {
    expect(() => parsePlan("nonsense input with no plan structure", "auto")).toThrow();
  });
});
