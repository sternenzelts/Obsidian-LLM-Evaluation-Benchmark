import { StrategyKey, TaskKey, MetricKey } from "./types";

export const STRATS: StrategyKey[] = ["zero_shot", "few_shot", "chain_of_thought", "react"];
export const TASKS:  TaskKey[]     = ["summarize", "qa", "sentiment", "custom"];

export const STRAT_LABEL: Record<StrategyKey, string> = {
  zero_shot: "Zero-Shot", few_shot: "Few-Shot",
  chain_of_thought: "Chain-of-Thought", react: "ReAct",
};
export const STRAT_COLOR: Record<StrategyKey, string> = {
  zero_shot: "#3d8ef8", few_shot: "#2ed573",
  chain_of_thought: "#ffa502", react: "#ff6b9d",
};
export const TASK_COLOR: string[] = ["#3d8ef8", "#2ed573", "#ffa502", "#ff6b9d"];
export const METRICS: MetricKey[] = ["bleu", "tfidf_similarity", "sbert_similarity", "composite"];
export const METRIC_LABEL: Record<MetricKey, string> = {
  bleu: "BLEU", tfidf_similarity: "TF-IDF",
  sbert_similarity: "SBERT", composite: "Composite",
};

// ─── Design tokens ────────────────────────────────────────────────────────────
export const S = {
  bg:    "#0b0f1a", bg2: "#0f1520", bg3: "#141c2e",
  bg4:   "#1a2338", bg5: "#212d42",
  border:"#1e2a40",
  text:  "#e2e8f0", text2: "#7d8ba8", text3: "#3d4d6a",
  accent:"#00d4c8", accent2: "#00ffcc",
} as const;

// ─── Global CSS injection ─────────────────────────────────────────────────────
export const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=Space+Grotesk:wght@400;500;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#0b0f1a;color:#e2e8f0;font-family:'Space Grotesk',sans-serif;font-size:13px}
  ::-webkit-scrollbar{width:4px;height:4px}
  ::-webkit-scrollbar-track{background:#0f1520}
  ::-webkit-scrollbar-thumb{background:#2a3148;border-radius:2px}
  select,input{outline:none}
`;
