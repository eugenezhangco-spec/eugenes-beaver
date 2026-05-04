import { useState } from "react";
import { CleanCategory } from "../types/mole";
import { moCleanDryRun, moClean, lastSessionStats, OperationStats } from "../hooks/useMo";
import { CompletionCard } from "./CompletionCard";

type State = "idle" | "scanning" | "preview" | "cleaning" | "done" | "error";

export function SmartClean() {
  const [state, setState] = useState<State>("idle");
  const [categories, setCategories] = useState<CleanCategory[]>([]);
  const [stats, setStats] = useState<OperationStats | null>(null);
  const [error, setError] = useState("");

  async function runScan() {
    setState("scanning");
    setError("");
    try {
      const cats = await moCleanDryRun();
      setCategories(cats);
      setState("preview");
    } catch (e) {
      setError(String(e));
      setState("error");
    }
  }

  async function runClean() {
    setState("cleaning");
    try {
      await moClean();
      const s = await lastSessionStats("clean");
      setStats(s);
      setState("done");
    } catch (e) {
      setError(String(e));
      setState("error");
    }
  }

  return (
    <div className="fade-in" style={{ flex: 1, overflowY: "auto", padding: "28px 24px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em" }}>Smart Clean</h1>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
          Preview what will be removed, then clean in one click.
        </p>
      </div>

      {state === "idle" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, gap: 16 }}>
          <div style={{ fontSize: 48, opacity: 0.3 }}>✦</div>
          <div style={{ fontSize: 15, color: "var(--text-secondary)" }}>Ready to scan your Mac</div>
          <button
            onClick={runScan}
            style={{
              marginTop: 8,
              padding: "10px 32px",
              borderRadius: 20,
              background: "var(--accent-blue)",
              border: "none",
              color: "#fff",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: "-0.01em",
            }}
          >
            Scan Now
          </button>
        </div>
      )}

      {state === "scanning" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, gap: 16 }}>
          <div className="spin" style={{ fontSize: 40 }}>◎</div>
          <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>Scanning your Mac…</div>
        </div>
      )}

      {(state === "preview" || state === "cleaning") && (
        <>
          <div style={{ marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              {categories.length} categories found
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={runScan}
                style={{ padding: "6px 14px", borderRadius: 8, background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)", cursor: "pointer", fontSize: 12 }}
              >
                Rescan
              </button>
              <button
                onClick={runClean}
                disabled={state === "cleaning"}
                style={{
                  padding: "6px 18px",
                  borderRadius: 8,
                  background: state === "cleaning" ? "var(--bg-card)" : "var(--accent-red)",
                  border: "none",
                  color: "#fff",
                  cursor: state === "cleaning" ? "default" : "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {state === "cleaning" ? (
                  <>
                    <span className="spin" style={{ fontSize: 12 }}>◎</span>
                    Cleaning…
                  </>
                ) : (
                  "Clean Now"
                )}
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {categories.map((cat) => (
              <div key={cat.name} className="card" style={{ padding: "14px 16px" }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 10 }}>
                  {cat.name}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {cat.items.map((item, i) => (
                    <div
                      key={i}
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
                    >
                      <span style={{ fontSize: 12, color: "var(--text-secondary)", flex: 1, paddingRight: 12 }}>
                        {item.description}
                      </span>
                      <span style={{ fontSize: 11, color: "var(--accent-orange)", fontWeight: 600, whiteSpace: "nowrap" }}>
                        {item.size || item.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {state === "done" && (
        <CompletionCard
          title="Your Mac just got lighter"
          subtitle="Cache files, logs, and temporary data have been removed."
          stats={stats || undefined}
          itemsLabel="Items removed"
          freedLabel="Space freed"
          onDone={() => { setState("idle"); setCategories([]); setStats(null); }}
        />
      )}

      {state === "error" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, gap: 12 }}>
          <div style={{ fontSize: 32 }}>⚠</div>
          <div style={{ fontSize: 13, color: "var(--accent-red)" }}>{error}</div>
          <button onClick={() => setState("idle")} style={{ padding: "6px 16px", borderRadius: 8, background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)", cursor: "pointer", fontSize: 13 }}>
            Go back
          </button>
        </div>
      )}
    </div>
  );
}
