export interface RubricScores {
  coherence: number;
  relevance: number;
  length:    number;
  accuracy:  number;
  composite: number;
}

export interface CellMetrics {
  bleu:             number;
  tfidf_similarity: number;
  sbert_similarity: number;
  rubric:           RubricScores;
}

export interface TokenUsage {
  input:  number;
  output: number;
  total:  number;
}

export interface EvalCell {
  prompt:     string;
  output:     string;
  tokens:     TokenUsage;
  latency_ms: number;
  cost_usd:   number;
  metrics:    CellMetrics;
}

export type StrategyKey = "zero_shot" | "few_shot" | "chain_of_thought" | "react";
export type TaskKey     = "summarize" | "qa" | "sentiment" | "custom";
export type MetricKey   = "bleu" | "tfidf_similarity" | "sbert_similarity" | "composite";

export type TaskEvals    = Partial<Record<StrategyKey, EvalCell>>;
export type AllEvals     = Partial<Record<TaskKey, TaskEvals>>;

export interface EvalMetadata {
  timestamp:  string;
  tasks:      TaskKey[];
  strategies: StrategyKey[];
  model:      string;
}

export interface EvalData {
  metadata:    EvalMetadata;
  evaluations: AllEvals;
}

export interface EffLabel { label: string; color: string }

export type SectionId = "overview" | "metrics" | "outputs" | "stats" | "heatmap";

export interface StatsRow {
  task: TaskKey; strategy: StrategyKey; present: true;
  composite: number; bleu: number; sbert: number; tfidf: number;
  tokens: number; latency: number; cost: number; efficiency: number;
}
export interface PendingRow { task: TaskKey; strategy: StrategyKey; present: false }
export type AnyRow = StatsRow | PendingRow;

export type SortableCol = keyof StatsRow;
