import { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

// ── Supabase connection ──
// These are safe to expose — the anon key only allows reads via RLS policies
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || "https://gedcvwwmiaxzduhzivzq.supabase.co",
  import.meta.env.VITE_SUPABASE_ANON_KEY || "YOUR_ANON_KEY_HERE"
);

// ── Filter options ──
const THEMES = [
  { id: "all", label: "All Themes", icon: "◈" },
  { id: "photonics", label: "Photonics / CPO", icon: "◉" },
  { id: "memory", label: "Memory / HBM", icon: "▣" },
  { id: "neocloud", label: "Neoclouds", icon: "☁" },
  { id: "connectivity", label: "Connectivity", icon: "⬡" },
  { id: "energy", label: "Energy / Power", icon: "⚡" },
  { id: "robotics", label: "Robotics / Defense", icon: "◎" },
  { id: "materials", label: "Critical Materials", icon: "⬢" },
  { id: "semiconductor", label: "Semiconductor Equip", icon: "◆" },
];

const SUPPLY_LAYERS = [
  { id: "all", label: "All Layers" },
  { id: "upstream", label: "Upstream (Raw/Substrate)" },
  { id: "midstream", label: "Midstream (Components)" },
  { id: "downstream", label: "Downstream (Systems)" },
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

// Default supply chain when DB value is null (Plan B fallback)
const DEFAULT_SUPPLY_CHAIN = [
  { name: "Upstream supplier", level: 0, highlight: false },
  { name: "Chokepoint company", level: 1, highlight: true },
  { name: "Downstream customer", level: 2, highlight: false },
];

const DEFAULT_VALUATION = {
  currentPE: "—",
  forwardPE: "—",
  revGrowth: "—",
  moat: "See thesis for details",
  catalyst: "See thesis for details",
  risk: "See thesis for details",
};

// ── Components ──

function ChokeBar({ score }) {
  const color =
    score >= 90 ? "#ff3b3b" : score >= 80 ? "#ff8c00" : score >= 70 ? "#ffd000" : "#4ade80";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div
        style={{
          width: 100,
          height: 6,
          background: "#1a1a2e",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${score}%`,
            height: "100%",
            background: color,
            borderRadius: 3,
            transition: "width 1s ease",
          }}
        />
      </div>
      <span
        style={{
          color,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        {score}
      </span>
    </div>
  );
}

function SupplyChainFlow({ chain }) {
  if (!chain || chain.length === 0) return null;
  return (
    <div style={{ padding: "16px 0" }}>
      {chain.map((node, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: 2 }}>
          <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: node.highlight ? "#ff3b3b" : "#2a2a4a",
                border: node.highlight ? "2px solid #ff6b6b" : "2px solid #3a3a5a",
                flexShrink: 0,
                boxShadow: node.highlight ? "0 0 12px rgba(255,59,59,0.5)" : "none",
              }}
            />
            <div
              style={{
                marginLeft: 12,
                padding: "8px 14px",
                background: node.highlight
                  ? "rgba(255,59,59,0.08)"
                  : "rgba(255,255,255,0.02)",
                border: node.highlight
                  ? "1px solid rgba(255,59,59,0.3)"
                  : "1px solid rgba(255,255,255,0.05)",
                borderRadius: 6,
                flex: 1,
              }}
            >
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11,
                  color: node.highlight ? "#ff6b6b" : "#8888aa",
                  letterSpacing: "0.02em",
                }}
              >
                {node.highlight ? "⚠ " : ""}
                {node.name}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function StockCard({ pick, expanded, onToggle }) {
  const convictionColor =
    pick.conviction === "HIGH"
      ? "#4ade80"
      : pick.conviction === "MEDIUM"
      ? "#ffd000"
      : "#ff8c00";

  const supplyChain = pick.supplyChain || pick.supply_chain || DEFAULT_SUPPLY_CHAIN;
  const valuation = pick.valuation || DEFAULT_VALUATION;

  return (
    <div
      style={{
        background: "linear-gradient(135deg, rgba(12,12,30,0.95), rgba(18,18,40,0.95))",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: 12,
        overflow: "hidden",
        transition: "all 0.3s ease",
        cursor: "pointer",
      }}
      onClick={onToggle}
    >
      <div
        style={{
          padding: "20px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8, flexWrap: "wrap" }}>
            <span
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 22,
                fontWeight: 700,
                color: "#fff",
                letterSpacing: "0.05em",
              }}
            >
              ${pick.ticker}
            </span>
            <span
              style={{
                fontSize: 11,
                padding: "3px 10px",
                borderRadius: 4,
                background: `${convictionColor}15`,
                color: convictionColor,
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 600,
                letterSpacing: "0.08em",
              }}
            >
              {pick.conviction}
            </span>
            <span
              style={{
                fontSize: 10,
                padding: "3px 8px",
                borderRadius: 4,
                background: "rgba(255,59,59,0.1)",
                color: "#ff6b6b",
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              CHOKE: {pick.chokeScore || pick.choke_score}
            </span>
          </div>
          <div
            style={{
              color: "#6a6a8a",
              fontSize: 13,
              fontFamily: "'DM Sans', sans-serif",
              marginBottom: 8,
            }}
          >
            {pick.name} · {pick.marketCap || pick.market_cap} · {pick.capLabel || pick.cap_label} Cap
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[pick.theme, pick.layer, (pick.market || "").toUpperCase()].map((tag, i) => (
              <span
                key={i}
                style={{
                  fontSize: 10,
                  padding: "2px 8px",
                  borderRadius: 3,
                  background: "rgba(255,255,255,0.04)",
                  color: "#5a5a7a",
                  fontFamily: "'JetBrains Mono', monospace",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
          <ChokeBar score={pick.chokeScore || pick.choke_score || 0} />
          <span
            style={{
              fontSize: 10,
              color: "#4a4a6a",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            Found {pick.dateFound || pick.date_found}
          </span>
        </div>
      </div>

      <div
        style={{
          padding: "0 24px 16px",
          color: "#8888aa",
          fontSize: 13,
          lineHeight: 1.6,
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        {expanded ? pick.thesis : (pick.thesis || "").slice(0, 150) + "..."}
      </div>

      {expanded && (
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
          {supplyChain && supplyChain.length > 0 && (
            <div style={{ padding: "20px 24px" }}>
              <div
                style={{
                  fontSize: 10,
                  color: "#ff6b6b",
                  fontFamily: "'JetBrains Mono', monospace",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                ⛓ SUPPLY CHAIN POSITION
              </div>
              <SupplyChainFlow chain={supplyChain} />
            </div>
          )}

          <div style={{ padding: "0 24px 24px" }}>
            <div
              style={{
                fontSize: 10,
                color: "#4ade80",
                fontFamily: "'JetBrains Mono', monospace",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                marginBottom: 12,
              }}
            >
              📊 VALUATION CASE
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                gap: 10,
              }}
            >
              {Object.entries(valuation).map(([key, val]) => (
                <div
                  key={key}
                  style={{
                    padding: "12px 14px",
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.04)",
                    borderRadius: 8,
                  }}
                >
                  <div
                    style={{
                      fontSize: 9,
                      color: "#5a5a7a",
                      fontFamily: "'JetBrains Mono', monospace",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      marginBottom: 4,
                    }}
                  >
                    {key.replace(/([A-Z])/g, " $1").trim()}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "#ccc",
                      fontFamily: "'DM Sans', sans-serif",
                      lineHeight: 1.4,
                    }}
                  >
                    {val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div
        style={{
          padding: "8px 24px",
          textAlign: "center",
          color: "#3a3a5a",
          fontSize: 11,
          fontFamily: "'JetBrains Mono', monospace",
          borderTop: "1px solid rgba(255,255,255,0.03)",
        }}
      >
        {expanded ? "▲ COLLAPSE" : "▼ EXPAND THESIS + SUPPLY CHAIN + VALUATION"}
      </div>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div style={{ textAlign: "center", padding: 60 }}>
      <div
        style={{
          width: 32,
          height: 32,
          border: "2px solid #1a1a2e",
          borderTop: "2px solid #ff3b3b",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
          margin: "0 auto 16px",
        }}
      />
      <p
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 12,
          color: "#4a4a6a",
        }}
      >
        Loading chokepoint data...
      </p>
    </div>
  );
}

// ── Main App ──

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

  // Fetch picks from Supabase on load
  useEffect(() => {
    async function fetchPicks() {
      try {
        const { data, error: dbError } = await supabase
          .from("chokepoint_picks")
          .select("*")
          .eq("is_active", true)
          .order("date_found", { ascending: false })
          .limit(50);

        if (dbError) throw dbError;

        // Transform snake_case DB columns to camelCase for the UI
        const transformed = (data || []).map((row) => ({
          ticker: row.ticker,
          name: row.name,
          theme: row.theme,
          layer: row.layer,
          market: row.market,
          capLabel: row.cap_label,
          marketCap: row.market_cap,
          chokeScore: row.choke_score,
          thesis: row.thesis,
          supplyChain: row.supply_chain || DEFAULT_SUPPLY_CHAIN,
          valuation: row.valuation || DEFAULT_VALUATION,
          conviction: row.conviction,
          dateFound: row.date_found,
        }));

        setPicks(transformed);
      } catch (err) {
        console.error("Failed to fetch picks:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPicks();
  }, []);

  const capMatch = (pick) => {
    if (capFilter === "all") return true;
    const mcStr = (pick.marketCap || "").replace("$", "").replace("B", "").replace("M", "");
    const mc = (pick.marketCap || "").includes("M")
      ? parseFloat(mcStr) / 1000
      : parseFloat(mcStr);
    if (isNaN(mc)) return true;
    switch (capFilter) {
      case "nano": return mc < 0.3;
      case "micro": return mc >= 0.3 && mc < 2;
      case "small": return mc >= 2 && mc < 10;
      case "mid": return mc >= 10 && mc < 50;
      case "large": return mc >= 50;
      default: return true;
    }
  };

  const filtered = picks.filter(
    (p) =>
      (themeFilter === "all" || p.theme === themeFilter) &&
      (layerFilter === "all" || p.layer === layerFilter) &&
      (marketFilter === "all" || p.market === marketFilter) &&
      capMatch(p)
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#06060f",
        color: "#e0e0e0",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #06060f; }
        ::-webkit-scrollbar-thumb { background: #1a1a2e; border-radius: 2px; }
        select option { background: #0a0a1a; color: #ccc; }
        body { background: #06060f; }
      `}</style>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "32px 20px" }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: "linear-gradient(135deg, #ff3b3b, #cc0000)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
              }}
            >
              ⛓
            </div>
            <div>
              <h1
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#fff",
                  letterSpacing: "0.04em",
                  lineHeight: 1.1,
                }}
              >
                CHOKEPOINT SCANNER
              </h1>
              <p
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 10,
                  color: "#ff6b6b",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  marginTop: 2,
                }}
              >
                HIDDEN BOTTLENECKS · FOUND BEFORE WALL STREET
              </p>
            </div>
          </div>
          <p
            style={{
              color: "#4a4a6a",
              fontSize: 13,
              lineHeight: 1.6,
              marginTop: 12,
              maxWidth: 700,
            }}
          >
            Maps trillion-dollar supply chains and finds the chokepoint companies
            everyone depends on — but nobody talks about. Updated daily with AI analysis.
          </p>
        </div>

        {/* Filters */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 24,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10,
              color: "#3a3a5a",
              letterSpacing: "0.1em",
              marginRight: 4,
            }}
          >
            FILTERS:
          </span>

          {[
            { val: themeFilter, set: setThemeFilter, opts: THEMES },
            { val: layerFilter, set: setLayerFilter, opts: SUPPLY_LAYERS },
            { val: capFilter, set: setCapFilter, opts: CAP_RANGES },
            { val: marketFilter, set: setMarketFilter, opts: MARKETS },
          ].map((f, i) => (
            <select
              key={i}
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              style={{
                background: "#0a0a1a",
                border: "1px solid rgba(255,255,255,0.08)",
                color: f.val === "all" ? "#5a5a7a" : "#ccc",
                padding: "6px 10px",
                borderRadius: 6,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                outline: "none",
                cursor: "pointer",
              }}
            >
              {f.opts.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.icon ? `${o.icon} ` : ""}
                  {o.label}
                </option>
              ))}
            </select>
          ))}

          <div style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
            {["cards", "table"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                style={{
                  background: view === v ? "rgba(255,59,59,0.15)" : "transparent",
                  border: `1px solid ${
                    view === v ? "rgba(255,59,59,0.3)" : "rgba(255,255,255,0.06)"
                  }`,
                  color: view === v ? "#ff6b6b" : "#4a4a6a",
                  padding: "4px 10px",
                  borderRadius: 4,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 10,
                  cursor: "pointer",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        {!loading && (
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              color: "#3a3a5a",
              marginBottom: 16,
              letterSpacing: "0.05em",
            }}
          >
            {filtered.length} CHOKEPOINT{filtered.length !== 1 ? "S" : ""} FOUND
          </div>
        )}

        {/* Loading state */}
        {loading && <LoadingSpinner />}

        {/* Error state */}
        {error && (
          <div
            style={{
              textAlign: "center",
              padding: 40,
              color: "#ff6b6b",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              background: "rgba(255,59,59,0.05)",
              borderRadius: 12,
              border: "1px solid rgba(255,59,59,0.1)",
            }}
          >
            Failed to load picks: {error}
            <br />
            <span style={{ color: "#4a4a6a", fontSize: 11 }}>
              Check your Supabase connection settings
            </span>
          </div>
        )}

        {/* Cards View */}
        {!loading && view === "cards" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map((pick, i) => (
              <StockCard
                key={pick.ticker + i}
                pick={pick}
                expanded={expanded === pick.ticker + i}
                onToggle={() =>
                  setExpanded(expanded === pick.ticker + i ? null : pick.ticker + i)
                }
              />
            ))}
          </div>
        )}

        {/* Table View */}
        {!loading && view === "table" && (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
              }}
            >
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                  {["Ticker", "Theme", "Layer", "Mkt Cap", "Choke", "Conv.", "Market"].map(
                    (h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: "left",
                          padding: "10px 12px",
                          color: "#4a4a6a",
                          fontSize: 10,
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          fontWeight: 600,
                        }}
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <tr
                    key={p.ticker + i}
                    onClick={() => {
                      setView("cards");
                      setExpanded(p.ticker + i);
                    }}
                    style={{
                      borderBottom: "1px solid rgba(255,255,255,0.03)",
                      cursor: "pointer",
                      transition: "background 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "rgba(255,59,59,0.04)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                  >
                    <td style={{ padding: "10px 12px", color: "#fff", fontWeight: 600 }}>
                      ${p.ticker}
                    </td>
                    <td style={{ padding: "10px 12px", color: "#6a6a8a" }}>{p.theme}</td>
                    <td style={{ padding: "10px 12px", color: "#6a6a8a" }}>{p.layer}</td>
                    <td style={{ padding: "10px 12px", color: "#aaa" }}>{p.marketCap}</td>
                    <td style={{ padding: "10px 12px" }}>
                      <ChokeBar score={p.chokeScore || 0} />
                    </td>
                    <td
                      style={{
                        padding: "10px 12px",
                        color:
                          p.conviction === "HIGH"
                            ? "#4ade80"
                            : p.conviction === "MEDIUM"
                            ? "#ffd000"
                            : "#ff8c00",
                        fontSize: 10,
                      }}
                    >
                      {p.conviction}
                    </td>
                    <td
                      style={{
                        padding: "10px 12px",
                        color: "#6a6a8a",
                        textTransform: "uppercase",
                      }}
                    >
                      {p.market}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filtered.length === 0 && !error && (
          <div
            style={{
              textAlign: "center",
              padding: 60,
              color: "#3a3a5a",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
            }}
          >
            No chokepoints match your filters. Try broadening your search.
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            marginTop: 40,
            padding: "20px 0",
            borderTop: "1px solid rgba(255,255,255,0.04)",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10,
              color: "#2a2a4a",
              letterSpacing: "0.05em",
              lineHeight: 1.8,
            }}
          >
            ⚠ FOR EDUCATIONAL PURPOSES ONLY · NOT FINANCIAL ADVICE · ALWAYS DO
            YOUR OWN RESEARCH
            <br />
            AI-generated analysis may contain errors · Verify all data
            independently before making investment decisions
          </p>
        </div>
      </div>
    </div>
  );
}
