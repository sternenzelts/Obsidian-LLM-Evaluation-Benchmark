import { FC, useState, ReactNode } from "react";
import { EvalData, StrategyKey, TaskKey, EvalCell } from "../types";
import { STRAT_COLOR, STRAT_LABEL, S, TASKS, STRATS } from "../constants";
import { getCell } from "../utils";
import { Tabs } from "./Shared";

interface OutputCardProps { cell: EvalCell | null; strat: StrategyKey; diffWords: Set<string> | null }
const OutputCard: FC<OutputCardProps> = ({ cell, strat, diffWords }) => {
  const [open, setOpen] = useState(true);
  const col = STRAT_COLOR[strat];

  const renderDiff = (text: string): ReactNode => {
    if (!diffWords) return text;
    return text.split(/(\s+)/).map((w, i) => {
      const clean = w.toLowerCase().replace(/\W/g, "");
      if (clean && !diffWords.has(clean))
        return <span key={i} style={{ background: "rgba(255,71,87,.18)", color: "#ff4757", borderRadius: 2, padding: "0 1px" }}>{w}</span>;
      return w;
    });
  };

  return (
    <div style={{ background: S.bg3, border: `1px solid ${S.border}`, borderRadius: 10, overflow: "hidden" }}>
      <div onClick={() => setOpen(o => !o)}
        style={{ padding: "10px 14px", background: S.bg4, display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".5px", textTransform: "uppercase", color: col }}>{STRAT_LABEL[strat]}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {cell
            ? <span style={{ fontSize: 10, padding: "2px 6px", borderRadius: 3, background: S.bg5, color: S.text2 }}>composite {cell.metrics.rubric.composite.toFixed(2)}</span>
            : <span style={{ fontSize: 10, padding: "2px 6px", borderRadius: 3, background: S.bg5, color: S.text3 }}>no data</span>}
          <span style={{ fontSize: 10, color: S.text3, display: "inline-block", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
        </div>
      </div>
      {open && (
        <div style={{ padding: "12px 14px", borderTop: `1px solid ${S.border}` }}>
          {cell ? (
            <>
              <div style={{ background: S.bg4, borderRadius: 6, padding: "8px 10px", fontSize: 10, color: S.text2, marginBottom: 10, fontFamily: "IBM Plex Mono, monospace", lineHeight: 1.5, maxHeight: 70, overflowY: "auto" }}>
                {cell.prompt.slice(0, 120)}{cell.prompt.length > 120 ? "…" : ""}
              </div>
              <div style={{ fontSize: 12, color: S.text, lineHeight: 1.65, marginBottom: 10, maxHeight: 130, overflowY: "auto" }}>
                {renderDiff(cell.output)}
              </div>
              <div style={{ display: "flex", gap: 14, fontSize: 10, color: S.text3 }}>
                <span><b style={{ color: S.text2 }}>Latency</b> {cell.latency_ms.toFixed(0)}ms</span>
                <span><b style={{ color: S.text2 }}>Tokens</b> {cell.tokens.total}</span>
                <span><b style={{ color: S.text2 }}>Cost</b> <span style={{ color: S.accent }}>${cell.cost_usd.toFixed(6)}</span></span>
                <span><b style={{ color: S.text2 }}>SBERT</b> {cell.metrics.sbert_similarity.toFixed(3)}</span>
              </div>
            </>
          ) : <div style={{ color: S.text3, fontStyle: "italic", fontSize: 12 }}>No data for this task/strategy combination.</div>}
        </div>
      )}
    </div>
  );
};

export const Outputs: FC<{ data: EvalData }> = ({ data }) => {
  const [activeTask, setActiveTask] = useState<TaskKey>("summarize");
  const [diffMode,   setDiffMode]   = useState(false);

  const refWords: Set<string> = (() => {
    const c = getCell(data, activeTask, "zero_shot");
    if (!c) return new Set();
    return new Set(c.output.toLowerCase().split(/\W+/).filter(Boolean));
  })();

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <Tabs options={TASKS.map(t => ({ value: t, label: t }))} active={activeTask} onChange={v => setActiveTask(v as TaskKey)} />
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: S.text2 }}>
          Diff mode
          <div onClick={() => setDiffMode(d => !d)}
            style={{ width: 32, height: 16, background: diffMode ? S.accent : S.bg5, borderRadius: 8, border: `1px solid ${S.border}`, cursor: "pointer", position: "relative", transition: "background .2s" }}>
            <div style={{ position: "absolute", top: 2, left: diffMode ? 17 : 2, width: 10, height: 10, borderRadius: "50%", background: "#fff", transition: "left .2s" }} />
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {STRATS.map(s => (
          <OutputCard key={s} strat={s} cell={getCell(data, activeTask, s)} diffWords={diffMode ? refWords : null} />
        ))}
      </div>
    </div>
  );
};
