import pivotData from "@/lib/pivotLevels.json";

export type PivotInput = {
  high: number | null;
  low: number | null;
  close: number | null;
  adr: number | null;
};

export type PivotLevels = {
  pivot: number;
  support1: number;
  support2: number;
  support3: number;
  resistance1: number;
  resistance2: number;
  resistance3: number;
};

export function calculatePivot(input: PivotInput): PivotLevels | null {
  if (input.high === null || input.low === null || input.close === null) return null;
  if (!Number.isFinite(input.high) || !Number.isFinite(input.low) || !Number.isFinite(input.close)) return null;
  if (input.high < input.low || input.close < input.low || input.close > input.high) return null;
  const pivot = (input.high + input.low + input.close) / 3;
  return {
    pivot,
    support1: 2 * pivot - input.high,
    support2: pivot - (input.high - input.low),
    support3: input.low - 2 * (input.high - pivot),
    resistance1: 2 * pivot - input.low,
    resistance2: pivot + (input.high - input.low),
    resistance3: input.high + 2 * (pivot - input.low),
  };
}

export const PIVOT_DATA = pivotData;
