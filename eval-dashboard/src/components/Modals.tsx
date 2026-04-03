import { FC, useState } from "react";
import { EvalData } from "../types";
import { S } from "../constants";

interface EmptyStateProps { onUpload: () => void; onPaste: () => void }
export const EmptyState: FC<EmptyStateProps> = ({ onUpload, onPaste }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 480, gap: 20 }}>
    <div style={{ width: 80, height: 80, background: S.bg3, border: `2px dashed ${S.border}`, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>📡</div>
    <div style={{ fontSize: 20, fontWeight: 700 }}>No Data Loaded</div>
    <div style={{ fontSize: 12, color: S.text2, textAlign: "center", maxWidth: 380, lineHeight: 1.7 }}>
      The Obsidian Observatory is idling. Upload an{" "}
      <code style={{ background: S.bg4, padding: "2px 6px", borderRadius: 4, color: S.accent, fontFamily: "IBM Plex Mono, monospace", fontSize: 11 }}>eval_*.json</code>{" "}
      file or paste raw JSON results to begin.
    </div>
    <div style={{ display: "flex", gap: 12 }}>
      <button onClick={onUpload} style={{ padding: "10px 20px", borderRadius: 8, border: "none", background: S.accent, color: "#000", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>⬆ Upload JSON File</button>
      <button onClick={onPaste}  style={{ padding: "10px 20px", borderRadius: 8, border: `1px solid ${S.border}`, background: "transparent", color: S.text, fontSize: 13, cursor: "pointer" }}>📋 Paste Raw JSON</button>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, width: "100%", maxWidth: 640 }}>
      {[
        { icon: "✓", title: "Format Check", desc: "Ensure your JSON follows the V2 schema with eval_metrics and model fields." },
        { icon: "↺", title: "Auto-Refresh",  desc: "Enable live updates to stream eval results from your CI/CD pipeline." },
        { icon: "⏱", title: "Load Recent",   desc: "No local file? Upload a JSON to load previous experimental runs." },
      ].map(h => (
        <div key={h.title} style={{ background: S.bg3, border: `1px solid ${S.border}`, borderRadius: 10, padding: 12, display: "flex", gap: 10 }}>
          <div style={{ width: 28, height: 28, background: S.bg4, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0 }}>{h.icon}</div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px", color: S.text, marginBottom: 4 }}>{h.title}</div>
            <div style={{ fontSize: 11, color: S.text2, lineHeight: 1.5 }}>{h.desc}</div>
          </div>
        </div>
      ))}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: S.text2 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#2ed573", display: "inline-block" }} />
      System Ready · Dashboard v2.4.0-stable
    </div>
  </div>
);

interface PasteModalProps { open: boolean; onClose: () => void; onLoad: (d: EvalData) => void }
export const PasteModal: FC<PasteModalProps> = ({ open, onClose, onLoad }) => {
  const [val, setVal] = useState("");
  if (!open) return null;
  const load = () => {
    try { onLoad(JSON.parse(val) as EvalData); onClose(); }
    catch (e) { alert("Invalid JSON: " + (e as Error).message); }
  };
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: S.bg3, border: `1px solid ${S.border}`, borderRadius: 12, padding: 20, width: 500, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 600 }}>Paste Raw JSON</div>
        <textarea value={val} onChange={e => setVal(e.target.value)}
          placeholder='{"metadata":{...},"evaluations":{...}}'
          style={{ background: S.bg4, border: `1px solid ${S.border}`, borderRadius: 8, color: S.text, fontFamily: "IBM Plex Mono, monospace", fontSize: 11, padding: 10, resize: "vertical", minHeight: 200, width: "100%" }} />
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "6px 14px", borderRadius: 6, border: `1px solid ${S.border}`, background: "transparent", color: S.text, fontSize: 12, cursor: "pointer" }}>Cancel</button>
          <button onClick={load}    style={{ padding: "6px 14px", borderRadius: 6, border: "none", background: S.accent, color: "#000", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Load</button>
        </div>
      </div>
    </div>
  );
};
