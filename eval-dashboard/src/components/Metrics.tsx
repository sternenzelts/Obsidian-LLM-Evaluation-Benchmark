import { FC, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import { EvalData, MetricKey, TaskKey } from "../types";
import { METRICS, METRIC_LABEL, STRATS, STRAT_LABEL, STRAT_COLOR, S, TASKS } from "../constants";
import { getCell, getMetricVal } from "../utils";
import { Tabs, Card, CardTitle, StratDot } from "./Shared";

export const Metrics: FC<{ data: EvalData }> = ({ data }) => {
  const [activeMetric, setActiveMetric] = useState<MetricKey>("bleu");
  const [activeTask,   setActiveTask]   = useState<TaskKey>("summarize");

  const barData = STRATS.map(s => {
    const cell = getCell(data, activeTask, s);
    return {
      strat:     STRAT_LABEL[s],
      bleu:      cell?.metrics.bleu ?? null,
      tfidf:     cell?.metrics.tfidf_similarity ?? null,
      sbert:     cell?.metrics.sbert_similarity ?? null,
      composite: cell?.metrics.rubric.composite ?? null,
    };
  });

  const rubricData = STRATS.map(s => {
    const cell = getCell(data, activeTask, s);
    return {
      strat:     STRAT_LABEL[s],
      coherence: cell ? +(cell.metrics.rubric.coherence / 5).toFixed(3) : null,
      relevance: cell ? +(cell.metrics.rubric.relevance / 5).toFixed(3) : null,
      length:    cell ? +(cell.metrics.rubric.length    / 5).toFixed(3) : null,
      accuracy:  cell ? +(cell.metrics.rubric.accuracy  / 5).toFixed(3) : null,
    };
  });

  const lineData = TASKS.map(tk => {
    const entry: Record<string, string | number | null> = { task: tk };
    STRATS.forEach(s => { entry[s] = getMetricVal(getCell(data, tk, s), activeMetric); });
    return entry;
  });

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <Tabs options={METRICS.map(m => ({ value: m, label: METRIC_LABEL[m] }))} active={activeMetric} onChange={v => setActiveMetric(v as MetricKey)} />
        <select value={activeTask} onChange={e => setActiveTask(e.target.value as TaskKey)}
          style={{ background: S.bg4, border: `1px solid ${S.border}`, borderRadius: 6, color: S.text, fontSize: 12, padding: "5px 10px" }}>
          {TASKS.map(tk => <option key={tk} value={tk}>{tk}</option>)}
        </select>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <Card>
          <CardTitle>All metrics — {activeTask}</CardTitle>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} margin={{ top: 4, right: 8, bottom: 4, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={S.border} />
              <XAxis dataKey="strat" tick={{ fill: S.text2, fontSize: 9 }} />
              <YAxis domain={[0, 1.1]} tick={{ fill: S.text2, fontSize: 10 }} />
              <Tooltip contentStyle={{ background: S.bg4, border: `1px solid ${S.border}`, borderRadius: 8, fontSize: 11 }} />
              <Bar dataKey="bleu"  fill="#3d8ef8cc" radius={[2,2,0,0]} name="BLEU" />
              <Bar dataKey="tfidf" fill="#2ed573cc" radius={[2,2,0,0]} name="TF-IDF" />
              <Bar dataKey="sbert" fill="#ffa502cc" radius={[2,2,0,0]} name="SBERT" />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            {[["BLEU","#3d8ef8"],["TF-IDF","#2ed573"],["SBERT","#ffa502"]].map(([l,c]) => (
                <span key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: S.text2 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
                </span>
              ))}
          </div>
        </Card>
        <Card>
          <CardTitle>Rubric sub-breakdown — {activeTask}</CardTitle>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={rubricData} margin={{ top: 4, right: 8, bottom: 4, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={S.border} />
              <XAxis dataKey="strat" tick={{ fill: S.text2, fontSize: 9 }} />
              <YAxis domain={[0, 4.5]} tick={{ fill: S.text2, fontSize: 10 }} />
              <Tooltip contentStyle={{ background: S.bg4, border: `1px solid ${S.border}`, borderRadius: 8, fontSize: 11 }} />
              <Bar dataKey="coherence" stackId="r" fill="#3d8ef8cc" name="Coherence" />
              <Bar dataKey="relevance" stackId="r" fill="#2ed573cc" name="Relevance" />
              <Bar dataKey="length"    stackId="r" fill="#ffa502cc" name="Length" />
              <Bar dataKey="accuracy"  stackId="r" fill="#ff6b9dcc" name="Accuracy" radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
            {[["Coherence","#3d8ef8"],["Relevance","#2ed573"],["Length","#ffa502"],["Accuracy","#ff6b9d"]].map(([l,c]) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: S.text2 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{l}
              </span>
            ))}
          </div>
        </Card>
      </div>
      <Card>
        <CardTitle>{METRIC_LABEL[activeMetric]} across all tasks</CardTitle>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={lineData} margin={{ top: 4, right: 8, bottom: 4, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={S.border} />
            <XAxis dataKey="task" tick={{ fill: S.text2, fontSize: 10 }} />
            <YAxis domain={activeMetric === "composite" ? [0, 5.5] : [0, 1.1]} tick={{ fill: S.text2, fontSize: 10 }} />
            <Tooltip contentStyle={{ background: S.bg4, border: `1px solid ${S.border}`, borderRadius: 8, fontSize: 11 }} />
            {STRATS.map(s => <Line key={s} type="monotone" dataKey={s} stroke={STRAT_COLOR[s]} strokeWidth={2} dot={{ r: 4 }} connectNulls name={STRAT_LABEL[s]} />)}
          </LineChart>
        </ResponsiveContainer>
        <div style={{ display: "flex", gap: 14, marginTop: 8, flexWrap: "wrap" }}>
          {STRATS.map(s => (
            <span key={s} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: S.text2 }}>
              <StratDot strat={s} size={6} />{STRAT_LABEL[s]}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
};
