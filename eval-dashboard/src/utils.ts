import { EvalData, TaskKey, StrategyKey, EvalCell, MetricKey, EffLabel } from "./types";
import { TASKS, STRATS } from "./constants";

export function getCell(data: EvalData, task: TaskKey, strat: StrategyKey): EvalCell | null {
  return data?.evaluations?.[task]?.[strat] ?? null;
}

export function getMetricVal(cell: EvalCell | null, metric: MetricKey): number | null {
  if (!cell) return null;
  if (metric === "composite") return cell.metrics.rubric.composite;
  return (cell.metrics as any)[metric] ?? null;
}

export function totalCost(data: EvalData): number {
  let t = 0;
  TASKS.forEach(tk => STRATS.forEach(s => { const c = getCell(data, tk, s); if (c) t += c.cost_usd; }));
  return t;
}

export function totalTokens(data: EvalData): number {
  let t = 0;
  TASKS.forEach(tk => STRATS.forEach(s => { const c = getCell(data, tk, s); if (c) t += c.tokens.total; }));
  return t;
}

export function avgLatency(data: EvalData): number {
  let t = 0, n = 0;
  TASKS.forEach(tk => STRATS.forEach(s => { const c = getCell(data, tk, s); if (c) { t += c.latency_ms; n++; } }));
  return n ? t / n : 0;
}

export function countEvals(data: EvalData): number {
  let n = 0;
  TASKS.forEach(tk => STRATS.forEach(s => { if (getCell(data, tk, s)) n++; }));
  return n;
}

export function effLabel(e: number): EffLabel {
  if (e > 5000) return { label: "Elite",     color: "#00d4c8" };
  if (e > 1000) return { label: "Excellent", color: "#2ed573" };
  if (e > 200)  return { label: "Moderate",  color: "#ffa502" };
  return               { label: "Low",       color: "#ff4757" };
}
