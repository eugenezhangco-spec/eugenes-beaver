import { useState } from "react";
import { moOptimizeDryRun, moOptimize, lastSessionStats, OperationStats } from "../hooks/useMo";
import { CompletionCard } from "./CompletionCard";

const ANSI_RE = /\x1b\[[0-9;]*m/g;
const stripAnsi = (s: string) => s.replace(ANSI_RE, "");

interface Section {
  title: string;
  items: string[];
}

function parseSections(raw: string): Section[] {
  const lines = stripAnsi(raw).split("\n");
  const sections: Section[] = [];
  let current: Section | null = null;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const head = trimmed.match(/^[➤►▸]\s+(.+)$/);
    if (head) {
      current = { title: head[1].trim(), items: [] };
      sections.push(current);
      continue;
    }
    if (current && (trimmed.startsWith("→") || trimmed.startsWith("✓") || trimmed.startsWith("◎"))) {
      current.items.push(trimmed.replace(/^[→✓◎]\s*/, "").trim());
    }
  }
  return sections.filter((s) => s.items.length > 0);
}

export function SystemMaintenance() {
  const [state, setState] = useState<"idle" | "scanning" | "preview" | "running" | "done" | "error">("idle");
  const [sections, setSections] = useState<Section[]>([]);
  const [stats, setStats] = useState<OperationStats | null>(null);
  const [error, setError] = useState("");

  async function runScan() {
    setState("scanning");
    setError("");
    try {
      const out = await moOptimizeDryRun();
      setSections(parseSections(out));
      setState("preview");
    } catch (e) {
      setError(String(e));
      setState("error");
    }
  }

  async function runOptimize() {
    setState("running");
    try {
      await moOptimize();
      const s = await lastSessionStats("optimize");
      setStats(s);
      setState("done");
    } catch (e) {
      setError(String(e));
      setState("error");
    }
  }

  return (
    <div className="fade-in" style={{ flex: 1, overflowY: "auto", padding: "32px 28px 28px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>System Maintenance</h1>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
          Rebuild databases, reset network services, and refresh system components.
        </p>
      </div>

      {state === "idle" && (
        <>
          <div className="card" style={{ padding: "16px 18px", marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 10 }}>What this does</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 24px", fontSize: 12, color: "var(--text-secondary)" }}>
              <div>· Rebuild Spotlight index</div>
              <div>· Reset DNS cache</div>
              <div>· Refresh Launch Services</div>
              <div>· Clear diagnostic logs</div>
              <div>· Repair font cache</div>
              <div>· Reset network services</div>
            </div>
          </div>
          <button
            onClick={runScan}
            style={{ padding: "10px 28px", borderRadius: 20, background: "var(--accent-blue)", border: "none", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600 }}
          >
            Scan System
          </button>
        </>
      )}

      {state === "scanning" && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 30 }}>
          <span className="spin">◎</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Checking system…</span>
        </div>
      )}

      {state === "preview" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{sections.length} maintenance areas</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={runScan} style={{ padding: "6px 14px", borderRadius: 8, background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)", cursor: "pointer", fontSize: 12 }}>
                Rescan
              </button>
              <button onClick={runOptimize} style={{ padding: "6px 18px", borderRadius: 8, background: "var(--accent-blue)", border: "none", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
                Run Maintenance
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {sections.map((s, i) => (
              <div key={i} className="card" style={{ padding: "14px 16px" }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 8 }}>{s.title}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {s.items.map((item, j) => (
                    <div key={j} style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {state === "running" && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 30 }}>
          <span className="spin">◎</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Running maintenance… this may take a minute</span>
        </div>
      )}

      {state === "done" && (
        <CompletionCard
          title="Your Mac is freshly tuned up"
          subtitle="System databases rebuilt, caches refreshed, network reset."
          stats={stats || undefined}
          showFreed={false}
          itemsLabel="System areas tuned"
          highlightDetail="Some refreshes (Spotlight reindex, font cache) continue in the background over the next few minutes."
          onDone={() => { setState("idle"); setStats(null); }}
        />
      )}

      {state === "error" && (
        <div style={{ paddingTop: 40, textAlign: "center" }}>
          <div style={{ fontSize: 13, color: "var(--accent-red)", marginBottom: 12, whiteSpace: "pre-wrap" }}>{error}</div>
          <button onClick={() => setState("idle")} style={{ padding: "6px 16px", borderRadius: 8, background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)", cursor: "pointer", fontSize: 13 }}>
            Go back
          </button>
        </div>
      )}
    </div>
  );
}
