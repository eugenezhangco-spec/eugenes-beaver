import { useState } from "react";
import { moInstallerDryRun, moInstaller, lastSessionStats, OperationStats } from "../hooks/useMo";
import { CompletionCard } from "./CompletionCard";

const ANSI_RE = /\x1b\[[0-9;]*m/g;
const stripAnsi = (s: string) => s.replace(ANSI_RE, "");

interface Item {
  description: string;
  size: string;
}

function parseInstallerOutput(raw: string): Item[] {
  const lines = stripAnsi(raw).split("\n").map((l) => l.trim()).filter(Boolean);
  const items: Item[] = [];
  for (const line of lines) {
    if (!line.startsWith("→")) continue;
    const content = line.replace(/^→\s*/, "").trim();
    const sizeMatch = content.match(/^(.*?)\s+([\d.]+\s*(?:GB|MB|KB|TB)\s*(?:dry)?)$/i);
    if (sizeMatch) {
      items.push({ description: sizeMatch[1].trim(), size: sizeMatch[2].trim() });
    } else {
      items.push({ description: content, size: "" });
    }
  }
  return items;
}

export function InstallerCleanup() {
  const [state, setState] = useState<"idle" | "scanning" | "preview" | "cleaning" | "done" | "error">("idle");
  const [items, setItems] = useState<Item[]>([]);
  const [stats, setStats] = useState<OperationStats | null>(null);
  const [error, setError] = useState("");

  async function runScan() {
    setState("scanning");
    setError("");
    try {
      const out = await moInstallerDryRun();
      setItems(parseInstallerOutput(out));
      setState("preview");
    } catch (e) {
      setError(String(e));
      setState("error");
    }
  }

  async function runClean() {
    setState("cleaning");
    try {
      await moInstaller();
      const s = await lastSessionStats("installer");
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
        <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>Installer Cleanup</h1>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
          Find old <code style={{ background: "var(--bg-card)", padding: "1px 5px", borderRadius: 3, fontSize: 11 }}>.dmg</code> and <code style={{ background: "var(--bg-card)", padding: "1px 5px", borderRadius: 3, fontSize: 11 }}>.pkg</code> files left behind in Downloads and caches.
        </p>
      </div>

      {state === "idle" && (
        <button
          onClick={runScan}
          style={{ padding: "10px 28px", borderRadius: 20, background: "var(--accent-blue)", border: "none", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600 }}
        >
          Scan for Installers
        </button>
      )}

      {state === "scanning" && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 30 }}>
          <span className="spin">◎</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Searching Downloads and caches…</span>
        </div>
      )}

      {state === "preview" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              {items.length === 0 ? "No installer files found" : `${items.length} items found`}
            </div>
            {items.length > 0 && (
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={runScan} style={{ padding: "6px 14px", borderRadius: 8, background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)", cursor: "pointer", fontSize: 12 }}>
                  Rescan
                </button>
                <button onClick={runClean} style={{ padding: "6px 18px", borderRadius: 8, background: "var(--accent-red)", border: "none", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
                  Remove All
                </button>
              </div>
            )}
          </div>
          {items.length > 0 ? (
            <div className="card" style={{ overflow: "hidden", padding: 0 }}>
              {items.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", padding: "11px 16px", borderBottom: i < items.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <span style={{ flex: 1, fontSize: 12, color: "var(--text-primary)" }}>{item.description}</span>
                  {item.size && (
                    <span style={{ fontSize: 12, color: "var(--accent-orange)", fontWeight: 600 }}>{item.size}</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", paddingTop: 30, fontSize: 13, color: "var(--text-tertiary)" }}>
              Your Downloads and caches are clean.
            </div>
          )}
        </>
      )}

      {state === "cleaning" && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 30 }}>
          <span className="spin">◎</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Removing installers…</span>
        </div>
      )}

      {state === "done" && (
        <CompletionCard
          title="Old installers cleared"
          subtitle="Those .dmg and .pkg files were just sitting in Downloads. Goodbye."
          stats={stats || undefined}
          itemsLabel="Installers removed"
          freedLabel="Space freed"
          onDone={() => { setState("idle"); setItems([]); setStats(null); }}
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
