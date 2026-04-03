import { FC } from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { EvalData, StrategyKey } from "../types";
import { METRICS, METRIC_LABEL, STRATS, TASKS, STRAT_LABEL, TASK_COLOR, STRAT_COLOR, S } from "../constants";
import { getMetricVal, getCell, countEvals, totalTokens, totalCost, avgLatency } from "../utils";
import { StatCard, SectionTitle, Card, CardTitle, StratDot } from "./Shared";
import { Report } from "./Report";

export const Overview: FC<{ data: EvalData }> = ({ data }) => {
  const radarData = METRICS.map(m => {
    const entry: Record<string, string | number> = { metric: METRIC_LABEL[m] };
    STRATS.forEach(s => {
      let sum = 0, n = 0;
      TASKS.forEach(tk => { const v = getMetricVal(getCell(data, tk, s), m); if (v !== null) { sum += v; n++; } });
      entry[s] = n ? +(sum / n).toFixed(3) : 0;
    });
    return entry;
  });

  const barData = STRATS.map(s => {
    const entry: Record<string, string | number | null> = { strat: STRAT_LABEL[s] };
    TASKS.forEach(tk => { entry[tk] = getMetricVal(getCell(data, tk, s), "composite"); });
    return entry;
  });

  const stratAvgs = STRATS.map(s => {
    let sum = 0, n = 0;
    TASKS.forEach(tk => { const v = getMetricVal(getCell(data, tk, s), "composite"); if (v !== null) { sum += v; n++; } });
    return { strat: s, avgs: TASKS.map(tk => getMetricVal(getCell(data, tk, s), "composite")), avg: n ? sum / n : null };
  }).sort((a, b) => (b.avg ?? 0) - (a.avg ?? 0));

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
        <StatCard label="Model"   value={data.metadata.model || "—"} sub={data.metadata.timestamp?.slice(0, 19).replace("T", " ")} accent={S.accent} />
        <StatCard label="Evals"   value={countEvals(data)} sub={`${countEvals(data)}/16 cells populated`} />
        <StatCard label="Tokens"  value={totalTokens(data).toLocaleString()} sub="across all runs" />
        <StatCard label="Cost"    value={`$${totalCost(data).toFixed(6)}`} sub={`avg latency ${avgLatency(data).toFixed(0)}ms`} accent={S.accent} />
      </div>

      <Report data={data} />

      <SectionTitle>Per-task winners</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
        {TASKS.map(tk => {
          let best: any = null, bestScore = -1, bestStrat: StrategyKey = "zero_shot";
          STRATS.forEach(s => { const c = getCell(data, tk, s); if (c && c.metrics.rubric.composite > bestScore) { bestScore = c.metrics.rubric.composite; best = c; bestStrat = s; } });
          return (
            <div key={tk} style={{ background: S.bg3, border: `1px solid ${best ? S.accent : S.border}`, borderRadius: 10, padding: 12, borderTop: `3px solid ${best ? S.accent : S.border}` }}>
              <div style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".6px", color: S.text3, marginBottom: 6 }}>{tk}</div>
              {best ? (
                <>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{STRAT_LABEL[bestStrat]}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: S.accent }}>{bestScore.toFixed(2)}</div>
                  <div style={{ fontSize: 10, color: S.text2, marginTop: 4 }}>
                    SBERT {best.metrics.sbert_similarity.toFixed(3)} · BLEU {best.metrics.bleu.toFixed(3)}
                  </div>
                </>
              ) : <div style={{ color: S.text3, fontStyle: "italic", fontSize: 12 }}>No data</div>}
            </div>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16, marginBottom: 20 }}>
        <Card>
          <CardTitle>Composite scores by strategy × task</CardTitle>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ top: 4, right: 8, bottom: 4, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={S.border} />
              <XAxis dataKey="strat" tick={{ fill: S.text2, fontSize: 10 }} />
              <YAxis domain={[0, 5.5]}  tick={{ fill: S.text2, fontSize: 10 }} />
              <Tooltip contentStyle={{ background: S.bg4, border: `1px solid ${S.border}`, borderRadius: 8, fontSize: 11 }} />
              {TASKS.map((tk, i) => <Bar key={tk} dataKey={tk} fill={TASK_COLOR[i] + "cc"} radius={[3, 3, 0, 0]} />)}
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 14, marginTop: 8, flexWrap: "wrap" }}>
            {TASKS.map((tk, i) => (
              <span key={tk} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: S.text2 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: TASK_COLOR[i], display: "inline-block" }} />{tk}
              </span>
            ))}
          </div>
        </Card>
        <Card>
          <CardTitle>Comparison Radar</CardTitle>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke={S.border} />
              <PolarAngleAxis dataKey="metric" tick={{ fill: S.text2, fontSize: 9 }} />
              <PolarRadiusAxis domain={[0, 1]} tick={false} axisLine={false} />
              {STRATS.map(s => <Radar key={s} dataKey={s} stroke={STRAT_COLOR[s]} fill={STRAT_COLOR[s]} fillOpacity={0.1} strokeWidth={1.5} dot={{ r: 3 }} />)}
            </RadarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
            {STRATS.map(s => (
              <span key={s} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: S.text2 }}>
                <StratDot strat={s} size={6} />{STRAT_LABEL[s]}
              </span>
            ))}
          </div>
        </Card>
      </div>

      <SectionTitle>Strategy rank table</SectionTitle>
      <div style={{ background: S.bg3, border: `1px solid ${S.border}`, borderRadius: 10, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: S.bg4 }}>
              {["Strategy", ...TASKS, "Avg Composite"].map(h => (
                <th key={h} style={{ padding: "9px 12px", textAlign: "left", fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px", color: S.text3 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stratAvgs.map(({ strat, avgs, avg }) => (
              <tr key={strat} style={{ borderTop: `1px solid ${S.border}` }}>
                <td style={{ padding: "9px 12px" }}><StratDot strat={strat as StrategyKey} />{STRAT_LABEL[strat as StrategyKey]}</td>
                {avgs.map((v, i) => (
                  <td key={i} style={{ padding: "9px 12px", fontWeight: 600, color: v !== null ? S.text : S.text3, fontStyle: v === null ? "italic" : "normal" }}>
                    {v !== null ? v.toFixed(2) : "—"}
                  </td>
                ))}
                <td style={{ padding: "9px 12px", fontWeight: 700, color: S.accent }}>{avg !== null ? avg.toFixed(2) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
