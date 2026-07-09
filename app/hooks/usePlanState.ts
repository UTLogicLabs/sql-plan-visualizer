import { useEffect, useMemo, useRef, useState } from "react";
import type { ParseResult } from "~/lib/parsers/types";
import { PlanParseError } from "~/lib/parsers/types";
import type { DialectOption } from "~/lib/parsePlan";
import { parsePlan } from "~/lib/parsePlan";

const DEBOUNCE_MS = 150;

export interface PlanState {
  rawText: string;
  setRawText: (text: string) => void;
  dialect: DialectOption;
  setDialect: (dialect: DialectOption) => void;
  result: ParseResult | null;
  error: PlanParseError | null;
}

export function usePlanState(initialRawText = "", initialDialect: DialectOption = "auto"): PlanState {
  const [rawText, setRawText] = useState(initialRawText);
  const [dialect, setDialect] = useState<DialectOption>(initialDialect);
  const [debouncedText, setDebouncedText] = useState(initialRawText);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDebouncedText(rawText), DEBOUNCE_MS);
    return () => clearTimeout(timerRef.current);
  }, [rawText]);

  const { result, error } = useMemo(() => {
    if (debouncedText.trim() === "") return { result: null, error: null };
    try {
      return { result: parsePlan(debouncedText, dialect), error: null };
    } catch (err) {
      return { result: null, error: err instanceof PlanParseError ? err : new PlanParseError(String(err)) };
    }
  }, [debouncedText, dialect]);

  return { rawText, setRawText, dialect, setDialect, result, error };
}
