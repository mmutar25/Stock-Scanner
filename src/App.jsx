import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || "https://gedcvwwmiaxzduhzivzq.supabase.co",
  import.meta.env.VITE_SUPABASE_ANON_KEY || "YOUR_ANON_KEY_HERE"
);

const THEMES = [
  { id: "all", label: "All Themes" },
  { id: "photonics", label: "Photonics / CPO" },
  { id: "memory", label: "Memory / HBM" },
  { id: "neocloud", label: "Neoclouds" },
  { id: "connectivity", label: "Connectivity" },
  { id: "energy", label: "Energy / Power" },
  { id: "robotics", label: "Robotics / Defense" },
  { id: "materials", label: "Critical Materials" },
  { id: "semiconductor", label: "Semiconductor" },
];

const SUPPLY_LAYERS = [
  { id: "all", label: "All Layers" },
  { id: "upstream", label: "Upstream" },
  { id: "midstream", label: "Midstream" },
  { id: "downstream", label: "Downstream" },
];

const CAP_RANGES = [
  { id: "all", label: "All Caps" },
  { id: "nano", label: "Nano (<$300M)" },
  { id: "micro", label: "Micro ($300M-$2B)" },
  { id: "small", label: "Small ($2B-$10B)" },
  { id: "mid", label: "Mid ($10B-$50B)" },
  { id: "large", label: "Large ($50B+)" },
];

const MARKETS = [
  { id: "all", label: "All Markets" },
  { id: "us", label: "US" },
  { id: "eu", label: "Europe" },
  { id: "asia", label: "Asia" },
];

const DEFAULT_SUPPLY_CHAIN = [
  { name: "Upstream supplier", level: 0, highlight: false },
  { name: "Chokepoint company", level: 1, highlight: true },
  { name: "Downstream customer", level: 2, highlight: false },
];

const DEFAULT_VALUATION = {
  currentPE: "—", forwardPE: "—", revGrowth: "—",
  moat: "See thesis", catalyst: "See thesis", risk: "See thesis",
};

function convictionStyle(c) {
  if (c === "HIGH") return { bg: "#dcfce7", text: "#166534", border: "#bbf7d0" };
  if (c === "MEDIUM") return { bg: "#fef9c3", text: "#854d0e", border: "#fef08a" };
  return { bg: "#ffedd5", text: "#9a3412", border: "#fed7aa" };
}

function scoreColor(s) {
  if (s >= 90) return "#dc2626";
  if (s >= 80) return "#ea580c";
  if (s >= 70) return "#ca8a04";
  return "#16a34a";
}

function ChokeBar({ score }) {
  const color = scoreColor(score);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ width: 80, height: 5, background: "#e5e7eb", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${score}%`, height: "100%", background: color, borderRadius: 3, transition: "width 0.8s ease" }} />
      </div>
      <span style={{ fontFamily: "var(--mono)", fontSize: 12, fontWeight: 700, color }}>{score}</span>
    </div>
  );
}

function SupplyChainFlow({ chain }) {
  if (!chain || chain.length === 0) return null;
  return (
    <div style={{ padding: "12px 0" }}>
      {chain.map((node, i) => (
        <div key={i} style={{ display: "flex", alignItems: "stretch" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 24 }}>
            <div style={{
              width: 10, height: 10, borderRadius: "50%", flexShrink: 0, marginTop: 10,
              background: node.highlight ? "#dc2626" : "#d1d5db",
              border: node.highlight ? "2px solid #fca5a5" : "2px solid #e5e7eb",
            }} />
            {i < chain.length - 1 && (
              <div style={{ width: 1.5, flex: 1, background: node.highlight ? "#fca5a5" : "#e5e7eb", minHeight: 8 }} />
            )}
          </div>
          <div style={{
            marginLeft: 10, padding: "7px 14px", marginBottom: 4, borderRadius: 6, flex: 1,
            background: node.highlight ? "#fef2f2" : "#f9fafb",
            border: node.highlight ? "1px solid #fecaca" : "1px solid #f3f4f6",
          }}>
            <span style={{
              fontFamily: "var(--mono)", fontSize: 11.5,
              color: node.highlight ? "#991b1b" : "#6b7280",
              fontWeight: node.highlight ? 600 : 400,
            }}>
              {node.highlight ? "▸ " : ""}{node.name}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function StockCard({ pick, expanded, onToggle }) {
  const conv = convictionStyle(pick.conviction);
  const supplyChain = pick.supplyChain || DEFAULT_SUPPLY_CHAIN;
  const valuation = pick.valuation || DEFAULT_VALUATION;
  const score = pick.chokeScore || 0;

  return (
    <div onClick={onToggle} style={{
      background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden",
      cursor: "pointer", transition: "box-shadow 0.2s",
      boxShadow: expanded ? "0 4px 24px rgba(0,0,0,0.08)" : "0 1px 3px rgba(0,0,0,0.04)",
    }}>
      <div style={{ padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "var(--mono)", fontSize: 20, fontWeight: 700, color: "#111827" }}>
              ${pick.ticker}
            </span>
            <span style={{
              fontSize: 11, padding: "2px 9px", borderRadius: 4, fontFamily: "var(--mono)", fontWeight: 600,
              background: conv.bg, color: conv.text, border: `1px solid ${conv.border}`,
            }}>{pick.conviction}</span>
            <span style={{
              fontSize: 10, padding: "2px 7px", borderRadius: 4, fontFamily: "var(--mono)", fontWeight: 600,
              background: "#fef2f2", color: scoreColor(score), border: "1px solid #fecaca",
            }}>CHOKE {score}</span>
          </div>
          <div style={{ color: "#6b7280", fontSize: 13 }}>
            {pick.name} · {pick.marketCap} · {pick.capLabel} Cap
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
            {[pick.theme, pick.layer, (pick.market || "").toUpperCase()].filter(Boolean).map((tag, i) => (
              <span key={i} style={{
                fontSize: 10, padding: "2px 8px", borderRadius: 4, fontFamily: "var(--mono)",
                background: "#f3f4f6", color: "#6b7280", border: "1px solid #e5e7eb",
                textTransform: "uppercase", letterSpacing: "0.05em",
              }}>{tag}</span>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
          <ChokeBar score={score} />
          <span style={{ fontSize: 11, color: "#9ca3af", fontFamily: "var(--mono)" }}>{pick.dateFound}</span>
        </div>
      </div>

      <div style={{ padding: "0 22px 14px", color: "#4b5563", fontSize: 13.5, lineHeight: 1.65 }}>
        {expanded ? pick.thesis : (pick.thesis || "").slice(0, 160) + "..."}
      </div>

      {expanded && (
        <div style={{ borderTop: "1px solid #f3f4f6" }}>
          {supplyChain.length > 0 && (
            <div style={{ padding: "18px 22px" }}>
              <div style={{
                fontSize: 11, color: "#dc2626", fontFamily: "var(--mono)",
                letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8, fontWeight: 600,
              }}>Supply chain position</div>
              <SupplyChainFlow chain={supplyChain} />
            </div>
          )}
          <div style={{ padding: "4px 22px 22px" }}>
            <div style={{
              fontSize: 11, color: "#16a34a", fontFamily: "var(--mono)",
              letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, fontWeight: 600,
            }}>Valuation case</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
              {Object.entries(valuation).map(([key, val]) => (
                <div key={key} style={{ padding: "10px 12px", background: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: 8 }}>
                  <div style={{
                    fontSize: 9, color: "#9ca3af", fontFamily: "var(--mono)",
                    letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 3,
                  }}>{key.replace(/([A-Z])/g, " $1").trim()}</div>
                  <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.4 }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div style={{
        padding: "8px 22px", textAlign: "center", color: "#9ca3af", fontSize: 11,
        fontFamily: "var(--mono)", borderTop: "1px solid #f3f4f6", background: "#fafafa",
      }}>
        {expanded ? "▲ Collapse" : "▼ Expand thesis + valuation"}
      </div>
    </div>
  );
}

export default function App() {
  const [picks, setPicks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [themeFilter, setThemeFilter] = useState("all");
  const [layerFilter, setLayerFilter] = useState("all");
  const [capFilter, setCapFilter] = useState("all");
  const [marketFilter, setMarketFilter] = useState("all");
  const [view, setView] = useState("cards");

  useEffect(() => {
    async function fetchPicks() {
      try {
        const { data, error: dbError } = await supabase
          .from("chokepoint_picks").select("*")
          .eq("is_active", true).order("date_found", { ascending: false }).limit(50);
        if (dbError) throw dbError;
        setPicks((data || []).map((r) => ({
          ticker: r.ticker, name: r.name, theme: r.theme, layer: r.layer, market: r.market,
          capLabel: r.cap_label, marketCap: r.market_cap, chokeScore: r.choke_score,
          thesis: r.thesis, supplyChain: r.supply_chain || DEFAULT_SUPPLY_CHAIN,
          valuation: r.valuation || DEFAULT_VALUATION, conviction: r.conviction, dateFound: r.date_found,
        })));
      } catch (err) { setError(err.message); } finally { setLoading(false); }
    }
    fetchPicks();
  }, []);

  const capMatch = (p) => {
    if (capFilter === "all") return true;
    const s = (p.marketCap || "").replace("$","").replace("B","").replace("M","");
    const mc = (p.marketCap || "").includes("M") ? parseFloat(s)/1000 : parseFloat(s);
    if (isNaN(mc)) return true;
    return capFilter === "nano" ? mc < 0.3 : capFilter === "micro" ? mc >= 0.3 && mc < 2
      : capFilter === "small" ? mc >= 2 && mc < 10 : capFilter === "mid" ? mc >= 10 && mc < 50
      : capFilter === "large" ? mc >= 50 : true;
  };

  const filtered = picks.filter((p) =>
    (themeFilter === "all" || p.theme === themeFilter) &&
    (layerFilter === "all" || p.layer === layerFilter) &&
    (marketFilter === "all" || p.market === marketFilter) && capMatch(p)
  );

  const selectStyle = (val) => ({
    background: "#fff", border: "1px solid #e5e7eb", color: val === "all" ? "#9ca3af" : "#374151",
    padding: "6px 28px 6px 10px", borderRadius: 6, fontFamily: "var(--mono)", fontSize: 11,
    outline: "none", cursor: "pointer", WebkitAppearance: "none", appearance: "none",
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center",
  });

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fa", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=JetBrains+Mono:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
        :root { --mono: 'JetBrains Mono', monospace; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f8f9fa; }
        @keyframes spin { to { transform: rotate(360deg) } }
      `}</style>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "36px 20px" }}>
        <div style={{ marginBottom: 32, borderBottom: "1px solid #e5e7eb", paddingBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center",
              background: "linear-gradient(135deg, #dc2626, #991b1b)", fontSize: 18, color: "#fff",
            }}>⛓</div>
            <div>
              <h1 style={{ fontFamily: "'Space Mono', monospace", fontSize: 22, fontWeight: 700, color: "#111827" }}>
                CHOKEPOINT SCANNER
              </h1>
              <p style={{ fontFamily: "var(--mono)", fontSize: 10.5, color: "#dc2626", letterSpacing: "0.12em", textTransform: "uppercase", marginTop: 2 }}>
                Hidden bottlenecks · Found before Wall Street
              </p>
            </div>
          </div>
          <p style={{ color: "#6b7280", fontSize: 13.5, lineHeight: 1.6, marginTop: 10, maxWidth: 640 }}>
            Maps trillion-dollar supply chains and surfaces the chokepoint companies everyone depends on — but nobody talks about. Updated daily.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "#9ca3af", letterSpacing: "0.08em", marginRight: 2 }}>FILTERS:</span>
          {[
            { val: themeFilter, set: setThemeFilter, opts: THEMES },
            { val: layerFilter, set: setLayerFilter, opts: SUPPLY_LAYERS },
            { val: capFilter, set: setCapFilter, opts: CAP_RANGES },
            { val: marketFilter, set: setMarketFilter, opts: MARKETS },
          ].map((f, i) => (
            <select key={i} value={f.val} onChange={(e) => f.set(e.target.value)} style={selectStyle(f.val)}>
              {f.opts.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          ))}
          <div style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
            {["cards", "table"].map((v) => (
              <button key={v} onClick={() => setView(v)} style={{
                background: view === v ? "#111827" : "#fff", color: view === v ? "#fff" : "#9ca3af",
                border: `1px solid ${view === v ? "#111827" : "#e5e7eb"}`,
                padding: "5px 12px", borderRadius: 6, fontFamily: "var(--mono)", fontSize: 10,
                cursor: "pointer", textTransform: "uppercase",
              }}>{v}</button>
            ))}
          </div>
        </div>

        {!loading && <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "#9ca3af", marginBottom: 14 }}>
          {filtered.length} chokepoint{filtered.length !== 1 ? "s" : ""} found
        </div>}

        {loading && (
          <div style={{ textAlign: "center", padding: 80 }}>
            <div style={{ width: 28, height: 28, border: "2.5px solid #e5e7eb", borderTop: "2.5px solid #dc2626", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 14px" }} />
            <p style={{ fontFamily: "var(--mono)", fontSize: 12, color: "#9ca3af" }}>Loading...</p>
          </div>
        )}

        {error && (
          <div style={{ padding: 28, color: "#991b1b", fontFamily: "var(--mono)", fontSize: 13, background: "#fef2f2", borderRadius: 10, border: "1px solid #fecaca", textAlign: "center" }}>
            Failed to load: {error}
          </div>
        )}

        {!loading && view === "cards" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map((pick, i) => (
              <StockCard key={pick.ticker + i} pick={pick}
                expanded={expanded === pick.ticker + i}
                onToggle={() => setExpanded(expanded === pick.ticker + i ? null : pick.ticker + i)} />
            ))}
          </div>
        )}

        {!loading && view === "table" && (
          <div style={{ overflowX: "auto", background: "#fff", borderRadius: 10, border: "1px solid #e5e7eb" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--mono)", fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #e5e7eb" }}>
                  {["Ticker","Theme","Layer","Cap","Choke","Conv.","Date"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "11px 14px", color: "#9ca3af", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600, background: "#fafafa" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => {
                  const conv = convictionStyle(p.conviction);
                  return (
                    <tr key={p.ticker + i} onClick={() => { setView("cards"); setExpanded(p.ticker + i); }}
                      style={{ borderBottom: "1px solid #f3f4f6", cursor: "pointer" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#f9fafb")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}>
                      <td style={{ padding: "11px 14px", color: "#111827", fontWeight: 600 }}>${p.ticker}</td>
                      <td style={{ padding: "11px 14px", color: "#6b7280" }}>{p.theme}</td>
                      <td style={{ padding: "11px 14px", color: "#6b7280" }}>{p.layer}</td>
                      <td style={{ padding: "11px 14px", color: "#374151" }}>{p.marketCap}</td>
                      <td style={{ padding: "11px 14px" }}><ChokeBar score={p.chokeScore || 0} /></td>
                      <td style={{ padding: "11px 14px" }}>
                        <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: conv.bg, color: conv.text, border: `1px solid ${conv.border}` }}>{p.conviction}</span>
                      </td>
                      <td style={{ padding: "11px 14px", color: "#9ca3af" }}>{p.dateFound}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filtered.length === 0 && !error && (
          <div style={{ textAlign: "center", padding: 60, color: "#9ca3af", fontFamily: "var(--mono)", fontSize: 13 }}>
            No chokepoints match your filters.
          </div>
        )}

        <div style={{ marginTop: 40, padding: "20px 0", borderTop: "1px solid #e5e7eb", textAlign: "center" }}>
          <p style={{ fontFamily: "var(--mono)", fontSize: 10, color: "#d1d5db", lineHeight: 1.8 }}>
            For educational purposes only · Not financial advice · Always do your own research
          </p>
        </div>
      </div>
    </div>
  );
}
