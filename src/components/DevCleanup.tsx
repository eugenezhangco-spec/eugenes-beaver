import { useState } from "react";
import { moPurgeDryRun, moPurge, lastSessionStats, OperationStats } from "../hooks/useMo";
import { CompletionCard } from "./CompletionCard";

const ANSI_RE = /\x1b\[[0-9;]*m/g;
const stripAnsi = (s: string) => s.replace(ANSI_RE, "");

export function DevCleanup() {
  const [state, setState] = useState<"idle" | "scanning" | "preview" | "cleaning" | "done" | "error">("idle");
  const [previewLines, setPreviewLines] = useState<string[]>([]);
  const [stats, setStats] = useState<OperationStats | null>(null);
  const [error, setError] = useState("");

  async function runScan() {
    setState("scanning");
    setError("");
    try {
      const out = stripAnsi(await moPurgeDryRun());
      const lines = out.split("\n").map((l) => l.trim()).filter(Boolean);
      setPreviewLines(lines);
      setState("preview");
    } catch (e) {
      setError(String(e));
      setState("error");
    }
  }

  async function runClean() {
    setState("cleaning");
    try {
      await moPurge();
      const s = await lastSessionStats("purge");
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
        <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em" }}>Dev Tools</h1>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
          Remove build artifacts — node_modules, .build, target directories.
        </p>
      </div>

      {/* Info card */}
      <div
        className="card"
        style={{ padding: "14px 16px", marginBottom: 20, display: "flex", gap: 12, alignItems: "flex-start" }}
      >
        <span style={{ fontSize: 18, marginTop: 1 }}>⌥</span>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
            What gets removed
          </div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>
            node_modules · Rust target/ · Swift .build · Go bin/ · Python __pycache__ and .venv
          </div>
        </div>
      </div>

      {state === "idle" && (
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={runScan}
            style={{ padding: "9px 24px", borderRadius: 8, background: "var(--accent-blue)", border: "none", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
          >
            Scan Projects
          </button>
        </div>
      )}

      {state === "scanning" && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 20 }}>
          <span className="spin">◎</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Scanning for dev artifacts…</span>
        </div>
      )}

      {state === "preview" && (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              {previewLines.length} items found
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
                style={{ padding: "6px 18px", borderRadius: 8, background: "var(--accent-red)", border: "none", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600 }}
              >
                Clean All
              </button>
            </div>
          </div>
          <div className="card" style={{ padding: "12px 16px", maxHeight: 340, overflowY: "auto" }}>
            {previewLines.map((line, i) => (
              <div key={i} style={{ fontSize: 11, color: "var(--text-secondary)", fontFamily: "monospace", padding: "3px 0", borderBottom: i < previewLines.length - 1 ? "1px solid var(--border)" : "none" }}>
                {line}
              </div>
            ))}
          </div>
        </>
      )}

      {state === "cleaning" && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 20 }}>
          <span className="spin">◎</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Removing artifacts…</span>
        </div>
      )}

      {state === "done" && (
        <CompletionCard
          title="Dev artifacts removed"
          subtitle="node_modules, build folders, and other reproducibles are gone."
          stats={stats || undefined}
          itemsLabel="Folders removed"
          freedLabel="Space freed"
          onDone={() => { setState("idle"); setPreviewLines([]); setStats(null); }}
        />
      )}

      {state === "error" && (
        <div style={{ paddingTop: 40, textAlign: "center" }}>
          <div style={{ fontSize: 13, color: "var(--accent-red)", marginBottom: 12 }}>{error}</div>
          <button onClick={() => setState("idle")} style={{ padding: "6px 16px", borderRadius: 8, background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)", cursor: "pointer", fontSize: 13 }}>
            Go back
          </button>
        </div>
      )}
    </div>
  );
}
