import { FC, useState, ReactNode } from "react";
import { EvalData, StatsRow, AnyRow, SortableCol } from "../types";
import { TASKS, STRATS, STRAT_LABEL, S } from "../constants";
import { getCell, effLabel } from "../utils";
import { SectionTitle, StratDot } from "./Shared";

export const Stats: FC<{ data: EvalData }> = ({ data }) => {
  const [sortCol, setSortCol] = useState<SortableCol>("composite");
  const [sortAsc, setSortAsc] = useState(false);

  const rows: AnyRow[] = [];
  TASKS.forEach(tk => STRATS.forEach(s => {
    const c = getCell(data, tk, s);
    if (c) {
      const comp = c.metrics.rubric.composite;
      const eff  = comp / ((c.cost_usd * 1e6) || 0.001);
      rows.push({ task: tk, strategy: s, present: true, composite: comp, bleu: c.metrics.bleu, sbert: c.metrics.sbert_similarity, tfidf: c.metrics.tfidf_similarity, tokens: c.tokens.total, latency: c.latency_ms, cost: c.cost_usd, efficiency: eff } as StatsRow);
    } else {
      rows.push({ task: tk, strategy: s, present: false });
    }
  }));

  const sorted = [...rows].sort((a, b) => {
    if (!a.present && !b.present) return 0;
    if (!a.present) return 1;
    if (!b.present) return -1;
    const v = (a as StatsRow)[sortCol] as number ?? 0;
    const w = (b as StatsRow)[sortCol] as number ?? 0;
    return sortAsc ? v - w : w - v;
  });

  const Th: FC<{ col: SortableCol; children: ReactNode }> = ({ col, children }) => (
    <th onClick={() => { setSortCol(col); setSortAsc(sortCol === col ? !sortAsc : false); }}
      style={{ padding: "9px 12px", textAlign: "left", fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px", color: sortCol === col ? S.accent : S.text3, cursor: "pointer", whiteSpace: "nowrap", background: S.bg4 }}>
      {children} {sortCol === col ? (sortAsc ? "↑" : "↓") : ""}
    </th>
  );

  const exportCSV = () => {
    const header = ["Task","Strategy","Composite","BLEU","SBERT","TF-IDF","Tokens","Latency(ms)","Cost($)","CostEff"];
    const csvRows = (rows.filter((r): r is StatsRow => r.present)).map(r =>
      [r.task, r.strategy, r.composite.toFixed(4), r.bleu.toFixed(4), r.sbert.toFixed(4), r.tfidf.toFixed(4), r.tokens, r.latency.toFixed(0), r.cost.toFixed(8), r.efficiency.toFixed(1)]
    );
    const csv = [header, ...csvRows].map(r => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "eval_results.csv"; a.click();
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <SectionTitle>Detailed Statistics</SectionTitle>
        <button onClick={exportCSV} style={{ padding: "6px 14px", borderRadius: 6, border: `1px solid ${S.border}`, background: "transparent", color: S.text, fontSize: 11, cursor: "pointer" }}>⬇ CSV Export</button>
      </div>
      <div style={{ background: S.bg3, border: `1px solid ${S.border}`, borderRadius: 10, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>
            <Th col="task">Task</Th><Th col="strategy">Strategy</Th>
            <Th col="composite">Composite</Th><Th col="bleu">BLEU</Th>
            <Th col="sbert">SBERT</Th><Th col="tfidf">TF-IDF</Th>
            <Th col="tokens">Tokens</Th><Th col="latency">Latency</Th>
            <Th col="cost">Cost</Th><Th col="efficiency">Cost Eff.</Th>
          </tr></thead>
          <tbody>
            {sorted.map((row, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${S.border}` }}>
                {row.present ? (
                  <>
                    <td style={{ padding: "9px 12px" }}>{row.task}</td>
                    <td style={{ padding: "9px 12px", whiteSpace: "nowrap" }}><StratDot strat={row.strategy} />{STRAT_LABEL[row.strategy]}</td>
                    <td style={{ padding: "9px 12px", fontWeight: 700, color: S.accent }}>{row.composite.toFixed(3)}</td>
                    <td style={{ padding: "9px 12px" }}>{row.bleu.toFixed(3)}</td>
                    <td style={{ padding: "9px 12px" }}>{row.sbert.toFixed(3)}</td>
                    <td style={{ padding: "9px 12px" }}>{row.tfidf.toFixed(3)}</td>
                    <td style={{ padding: "9px 12px" }}>{row.tokens}</td>
                    <td style={{ padding: "9px 12px" }}>{row.latency.toFixed(0)}ms</td>
                    <td style={{ padding: "9px 12px", color: S.accent }}>${row.cost.toFixed(6)}</td>
                    <td style={{ padding: "9px 12px" }}>
                      {(() => { const e = effLabel(row.efficiency); return <span style={{ padding: "2px 7px", borderRadius: 3, fontSize: 10, fontWeight: 700, background: e.color + "22", color: e.color }}>{e.label}</span>; })()}
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ padding: "9px 12px", color: S.text3 }}>{row.task}</td>
                    <td style={{ padding: "9px 12px", color: S.text3 }}>{STRAT_LABEL[row.strategy]}</td>
                    <td colSpan={8} style={{ padding: "9px 12px", color: S.text3, fontStyle: "italic" }}>— pending data —</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
