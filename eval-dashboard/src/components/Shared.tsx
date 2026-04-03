import { FC, ReactNode, CSSProperties, useState } from "react";
import { S, STRAT_COLOR } from "../constants";
import { StrategyKey } from "../types";

export interface StatCardProps { label: string; value: ReactNode; sub?: string; accent?: string }
export const StatCard: FC<StatCardProps> = ({ label, value, sub, accent }) => (
  <div style={{ background: S.bg3, border: `1px solid ${S.border}`, borderRadius: 10, padding: "12px 16px" }}>
    <div style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".6px", color: S.text3, marginBottom: 6 }}>{label}</div>
    <div style={{ fontSize: 22, fontWeight: 700, color: accent ?? S.text, letterSpacing: "-.5px" }}>{value}</div>
    {sub && <div style={{ fontSize: 11, color: S.text2, marginTop: 3 }}>{sub}</div>}
  </div>
);

export const SectionTitle: FC<{ children: ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 13, fontWeight: 600, color: S.text, marginBottom: 14 }}>{children}</div>
);

interface CardProps { children: ReactNode; style?: CSSProperties }
export const Card: FC<CardProps> = ({ children, style = {} }) => (
  <div style={{ background: S.bg3, border: `1px solid ${S.border}`, borderRadius: 10, padding: "14px 16px", ...style }}>
    {children}
  </div>
);

export const CardTitle: FC<{ children: ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".6px", color: S.text3, marginBottom: 12 }}>{children}</div>
);

interface StratDotProps { strat: StrategyKey; size?: number }
export const StratDot: FC<StratDotProps> = ({ strat, size = 8 }) => (
  <span style={{ display: "inline-block", width: size, height: size, borderRadius: "50%", background: STRAT_COLOR[strat], marginRight: 6, flexShrink: 0 }} />
);

interface TabOption { value: string; label: string }
interface TabsProps { options: TabOption[]; active: string; onChange: (v: string) => void; style?: CSSProperties }
export const Tabs: FC<TabsProps> = ({ options, active, onChange, style = {} }) => (
  <div style={{ display: "flex", gap: 4, ...style }}>
    {options.map(o => (
      <button key={o.value} onClick={() => onChange(o.value)} style={{
        padding: "5px 12px", borderRadius: 6,
        border: `1px solid ${active === o.value ? S.accent : S.border}`,
        background: active === o.value ? S.accent : "transparent",
        color: active === o.value ? "#000" : S.text2,
        fontSize: 11, fontWeight: 600, cursor: "pointer", transition: "all .15s",
      }}>{o.label}</button>
    ))}
  </div>
);

interface NavItemProps { icon: string; label: string; active: boolean; onClick: () => void }
export const NavItem: FC<NavItemProps> = ({ icon, label, active, onClick }) => {
  const [hov, setHov] = useState(false);
  return (
    <div style={{ position: "relative" }} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      <button onClick={onClick} style={{ width: 36, height: 36, borderRadius: 8, border: "none", background: active ? S.bg4 : "transparent", color: active ? S.accent : hov ? S.text : S.text3, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, transition: "all .15s" }}>
        {icon}
      </button>
      {hov && (
        <div style={{ position: "absolute", left: 44, top: "50%", transform: "translateY(-50%)", background: S.bg4, border: `1px solid ${S.border}`, color: S.text, fontSize: 11, padding: "4px 8px", borderRadius: 4, whiteSpace: "nowrap", zIndex: 99, pointerEvents: "none" }}>
          {label}
        </div>
      )}
    </div>
  );
};
