import { FC, useState } from "react";
import { EvalData, MetricKey } from "../types";
import { METRICS, METRIC_LABEL, STRATS, STRAT_LABEL, S, TASKS } from "../constants";
import { getMetricVal, getCell } from "../utils";
import { SectionTitle, Card } from "./Shared";

export const Heatmap: FC<{ data: EvalData }> = ({ data }) => {
  const [metric, setMetric] = useState<MetricKey>("composite");

  const allVals: number[] = [];
  TASKS.forEach(tk => STRATS.forEach(s => { const v = getMetricVal(getCell(data, tk, s), metric); if (v !== null) allVals.push(v); }));
  const minV = Math.min(...allVals), maxV = Math.max(...allVals);

  const cellColor = (v: number) => {
    const t = (v - minV) / ((maxV - minV) || 1);
    const r = Math.round(26 + t * (0 - 26));
    const g = Math.round(58 + t * (212 - 58));
    const b = Math.round(92 + t * (200 - 92));
    return { bg: `rgb(${r},${g},${b})`, text: t > 0.5 ? "#061a1a" : "#9fe1cb" };
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <SectionTitle>Strategy Heatmap</SectionTitle>
        <select value={metric} onChange={e => setMetric(e.target.value as MetricKey)}
          style={{ background: S.bg4, border: `1px solid ${S.border}`, borderRadius: 6, color: S.text, fontSize: 12, padding: "5px 10px" }}>
          {METRICS.map(m => <option key={m} value={m}>Metric: {METRIC_LABEL[m]}</option>)}
        </select>
      </div>
      <Card>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 4 }}>
            <thead>
              <tr>
                <th style={{ width: 90, fontSize: 10, color: S.text3, textAlign: "left", padding: "4px 8px" }} />
                {STRATS.map(s => (
                  <th key={s} style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px", color: S.text3, padding: "4px 6px", textAlign: "center" }}>{STRAT_LABEL[s]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TASKS.map(tk => (
                <tr key={tk}>
                  <td style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px", color: S.text3, padding: "4px 8px" }}>{tk}</td>
                  {STRATS.map(s => {
                    const v = getMetricVal(getCell(data, tk, s), metric);
                    const clr = v !== null ? cellColor(v) : null;
                    return (
                      <td key={s} style={{ padding: 2 }}>
                        <div
                          style={{ height: 58, borderRadius: 6, background: clr ? clr.bg : S.bg4, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, cursor: "default", transition: "transform .15s" }}
                          onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.05)")}
                          onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}>
                          {v !== null
                            ? <><div style={{ fontSize: 14, fontWeight: 700, color: clr!.text }}>{v.toFixed(3)}</div><div style={{ fontSize: 9, opacity: .7, color: clr!.text }}>{STRAT_LABEL[s]}</div></>
                            : <div style={{ color: S.text3, fontSize: 12 }}>—</div>}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14, fontSize: 10, color: S.text2 }}>
          <span>Low (0.0)</span>
          <div style={{ height: 8, width: 200, borderRadius: 4, background: "linear-gradient(to right, #1a3a5c, #00d4c8)" }} />
          <span>High (1.0)</span>
        </div>
      </Card>
    </div>
  );
};
