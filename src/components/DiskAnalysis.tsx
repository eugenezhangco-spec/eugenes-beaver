import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { revealInFinder } from "../hooks/useMo";

interface DiskEntry {
  size: string;
  path: string;
  label: string;
}

function parseDuOutput(raw: string): DiskEntry[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const tab = line.indexOf("\t");
      if (tab === -1) return null;
      const size = line.slice(0, tab).trim();
      const fullPath = line.slice(tab + 1).trim();
      const label = fullPath.split("/").pop() || fullPath;
      return { size, path: fullPath, label };
    })
    .filter((e): e is DiskEntry => e !== null);
}

function sizeToBytes(size: string): number {
  const m = size.match(/^([\d.]+)\s*([KMGT]?)B?$/i);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  const u = m[2].toUpperCase();
  if (u === "T") return n * 1e12;
  if (u === "G") return n * 1e9;
  if (u === "M") return n * 1e6;
  if (u === "K") return n * 1e3;
  return n;
}

export function DiskAnalysis() {
  const [state, setState] = useState<"idle" | "analyzing" | "done" | "error">("idle");
  const [entries, setEntries] = useState<DiskEntry[]>([]);
  const [error, setError] = useState("");

  async function run() {
    setState("analyzing");
    setError("");
    try {
      const out = await invoke<string>("analyze_disk");
      const parsed = parseDuOutput(out);
      setEntries(parsed);
      setState("done");
    } catch (e) {
      setError(String(e));
      setState("error");
    }
  }

  const maxBytes = entries.length > 0 ? sizeToBytes(entries[0].size) : 1;

  return (
    <div className="fade-in" style={{ flex: 1, overflowY: "auto", padding: "28px 24px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em" }}>Disk Space</h1>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
          Find what's taking up space on your Mac.
        </p>
      </div>

      {state === "idle" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, gap: 16 }}>
          <div style={{ fontSize: 48, opacity: 0.3 }}>◎</div>
          <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            Scan your Mac to find the largest folders
          </div>
          <button
            onClick={run}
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
            }}
          >
            Analyze Disk
          </button>
        </div>
      )}

      {state === "analyzing" && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 60, gap: 16 }}>
          <div className="spin" style={{ fontSize: 40 }}>◎</div>
          <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>Scanning disk usage…</div>
          <div style={{ fontSize: 12, color: "var(--text-tertiary)" }}>This may take a few seconds</div>
        </div>
      )}

      {state === "done" && (
        <>
          <div
            style={{
              marginBottom: 16,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              {entries.length} locations scanned
            </div>
            <button
              onClick={run}
              style={{
                padding: "5px 14px",
                borderRadius: 8,
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                color: "var(--text-primary)",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              Re-scan
            </button>
          </div>

          <div className="card" style={{ overflow: "hidden" }}>
            {entries.map((entry, i) => {
              const pct = (sizeToBytes(entry.size) / maxBytes) * 100;
              const barColor =
                pct > 60
                  ? "var(--accent-red)"
                  : pct > 30
                  ? "var(--accent-orange)"
                  : "var(--accent-blue)";
              return (
                <div
                  key={i}
                  style={{
                    padding: "14px 16px",
                    borderBottom:
                      i < entries.length - 1 ? "1px solid var(--border)" : "none",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 6,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 13,
                          color: "var(--text-primary)",
                          fontWeight: 600,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          flex: 1,
                          paddingRight: 12,
                        }}
                      >
                        {entry.label}
                      </span>
                      <span
                        style={{
                          fontSize: 13,
                          color: barColor,
                          fontWeight: 700,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {entry.size}
                      </span>
                    </div>
                    <div className="progress-bar" style={{ height: 6 }}>
                      <div
                        className="progress-fill"
                        style={{ width: `${pct}%`, background: barColor }}
                      />
                    </div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "var(--text-tertiary)",
                        marginTop: 5,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {entry.path}
                    </div>
                  </div>
                  <button
                    onClick={() => revealInFinder(entry.path).catch(() => {})}
                    title="Reveal in Finder"
                    style={{
                      padding: "6px 10px",
                      borderRadius: 6,
                      background: "var(--bg-hover)",
                      border: "1px solid var(--border)",
                      color: "var(--text-secondary)",
                      cursor: "pointer",
                      fontSize: 11,
                      fontWeight: 500,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    Open ↗
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {state === "error" && (
        <div style={{ paddingTop: 40, textAlign: "center" }}>
          <div
            style={{ fontSize: 13, color: "var(--accent-red)", marginBottom: 12 }}
          >
            {error}
          </div>
          <button
            onClick={() => setState("idle")}
            style={{
              padding: "6px 16px",
              borderRadius: 8,
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            Go back
          </button>
        </div>
      )}
    </div>
  );
}
