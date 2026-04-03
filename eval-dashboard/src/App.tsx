import { useState, useRef, useEffect } from "react";
import { EvalData, SectionId } from "./types";
import { S, GLOBAL_CSS, TASKS, STRATS } from "./constants";
import { getCell, totalCost } from "./utils";

// Components
import { NavItem } from "./components/Shared";
import { Overview } from "./components/Overview";
import { Metrics } from "./components/Metrics";
import { Outputs } from "./components/Outputs";
import { Stats } from "./components/Stats";
import { Heatmap } from "./components/Heatmap";
import { PasteModal, EmptyState } from "./components/Modals";

const NAV: { id: SectionId; icon: string; label: string }[] = [
  { id: "overview", icon: "⊞", label: "Overview" },
  { id: "metrics",  icon: "▦", label: "Metrics"  },
  { id: "outputs",  icon: "≡", label: "Outputs"  },
  { id: "stats",    icon: "▤", label: "Stats"    },
  { id: "heatmap",  icon: "⊡", label: "Heatmap"  },
];

export default function App() {
  const [data,     setData]     = useState<EvalData | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [section,  setSection]  = useState<SectionId>("overview");
  const [pasteOpen, setPasteOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/results.json")
      .then(r => r.json())
      .then(d => { setData(d); setFileName("results.json"); })
      .catch(() => console.log("No results.json found. Ready for upload/paste."));
  }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setFileName(f.name);
    const r = new FileReader();
    r.onload = ev => { try { setData(JSON.parse(ev.target?.result as string) as EvalData); } catch { alert("Invalid JSON"); } };
    r.readAsText(f);
  };

  const exportCSV = () => {
    if (!data) return;
    const header = ["Task","Strategy","Composite","BLEU","SBERT","TF-IDF","Tokens","Latency(ms)","Cost($)"];
    const rows: (string | number)[][] = [];
    TASKS.forEach(tk => STRATS.forEach(s => {
      const c = getCell(data, tk, s);
      if (c) rows.push([tk, s, c.metrics.rubric.composite.toFixed(4), c.metrics.bleu.toFixed(4), c.metrics.sbert_similarity.toFixed(4), c.metrics.tfidf_similarity.toFixed(4), c.tokens.total, c.latency_ms.toFixed(0), c.cost_usd.toFixed(8)]);
    }));
    const csv = [header, ...rows].map(r => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "eval_results.csv"; a.click();
  };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: S.bg, color: S.text, fontFamily: "'Space Grotesk', sans-serif" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 20px", height: 48, background: S.bg2, borderBottom: `1px solid ${S.border}`, flexShrink: 0 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: S.accent, letterSpacing: ".5px" }}>Obsidian</span>
          <span style={{ fontSize: 13, fontWeight: 600, flex: 1 }}>{fileName || "New Evaluation"}</span>
          <input placeholder="Search experiments..." style={{ background: S.bg3, border: `1px solid ${S.border}`, borderRadius: 6, color: S.text, fontSize: 11, padding: "4px 10px", width: 180 }} />
          {data && (
            <>
              <span style={{ fontSize: 10, color: S.text2 }}>EST. COST</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: S.accent }}>${totalCost(data).toFixed(6)}</span>
              <button onClick={() => { setData(null); setFileName(null); }} style={{ padding: "5px 12px", borderRadius: 6, border: `1px solid ${S.border}`, background: "transparent", color: "#ff4757", fontSize: 11, fontWeight: 600, cursor: "pointer", marginLeft: 8 }}>Clear Results</button>
            </>
          )}
          <button onClick={exportCSV} style={{ padding: "5px 12px", borderRadius: 6, border: `1px solid ${S.border}`, background: "transparent", color: S.text, fontSize: 11, cursor: "pointer" }}>Export CSV</button>
          <button onClick={() => fileRef.current?.click()} style={{ padding: "5px 12px", borderRadius: 6, border: "none", background: S.accent, color: "#000", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>Upload JSON</button>
          <input ref={fileRef} type="file" accept=".json" style={{ display: "none" }} onChange={handleFile} />
        </div>

        {/* Body */}
        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* Sidebar */}
          <div style={{ width: 48, background: S.bg2, borderRight: `1px solid ${S.border}`, display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 0", gap: 4, flexShrink: 0 }}>
            {NAV.map(n => <NavItem key={n.id} icon={n.icon} label={n.label} active={section === n.id} onClick={() => setSection(n.id)} />)}
          </div>

          {/* Main */}
          <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
            {!data ? (
              <EmptyState onUpload={() => fileRef.current?.click()} onPaste={() => setPasteOpen(true)} />
            ) : (
              <>
                {section === "overview" && <Overview data={data} />}
                {section === "metrics"  && <Metrics  data={data} />}
                {section === "outputs"  && <Outputs  data={data} />}
                {section === "stats"    && <Stats    data={data} />}
                {section === "heatmap"  && <Heatmap  data={data} />}
              </>
            )}
          </div>
        </div>
      </div>

      <PasteModal open={pasteOpen} onClose={() => setPasteOpen(false)} onLoad={setData} />
    </>
  );
}
