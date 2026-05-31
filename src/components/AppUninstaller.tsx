import { useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { InstalledApp } from "../types/mole";
import { moListApps, moUninstall, moUninstallConfirm, lastSessionStats, OperationStats } from "../hooks/useMo";
import { CompletionCard } from "./CompletionCard";

const ANSI_RE = /\x1b\[[0-9;]*m/g;
const stripAnsi = (s: string) => s.replace(ANSI_RE, "");

type State = "loading" | "list" | "preview" | "uninstalling" | "done" | "error";

function sourceColor(source: string): string {
  if (source === "Homebrew") return "#FB923C";
  if (source === "App Store") return "#0A84FF";
  return "var(--text-tertiary)";
}

export function AppUninstaller() {
  const [state, setState] = useState<State>("loading");
  const [apps, setApps] = useState<InstalledApp[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<InstalledApp | null>(null);
  const [previewLines, setPreviewLines] = useState<string[]>([]);
  const [stats, setStats] = useState<OperationStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadApps();
  }, []);

  async function loadApps() {
    setState("loading");
    setError("");
    try {
      const list = await moListApps();
      const sorted = [...list].sort((a, b) => bytesFromSize(b.size) - bytesFromSize(a.size));
      setApps(sorted);
      setState("list");
    } catch (e) {
      setError(String(e));
      setState("error");
    }
  }

  async function pickApp(app: InstalledApp) {
    setSelected(app);
    setState("preview");
    try {
      const out = stripAnsi(await moUninstall(app.uninstall_name));
      const lines = out
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("Loading") && !l.startsWith("Collecting"));
      setPreviewLines(lines);
    } catch (e) {
      setError(String(e));
      setState("error");
    }
  }

  async function confirm() {
    if (!selected) return;
    setState("uninstalling");
    try {
      await moUninstallConfirm(selected.uninstall_name);
      const s = await lastSessionStats("uninstall");

      // Verify the app was actually removed. Apple-bundled apps like GarageBand,
      // iMovie, Pages etc. are owned by root and silently fail without admin.
      const stillThere = await invoke<boolean>("path_exists", { path: selected.path });
      if (stillThere) {
        const isAppleApp = selected.bundle_id.startsWith("com.apple.");
        if (isAppleApp) {
          setError(
            `${selected.name} is an Apple system app that ships with macOS. It can't be removed without your administrator password — and even then, macOS may reinstall it during the next system update.\n\nIf you really want to remove it, open Terminal and run:\nsudo rm -rf "${selected.path}"`,
          );
        } else {
          setError(
            `${selected.name} couldn't be fully removed. Some of its files need administrator permission to delete. Try quitting the app first if it's running, then try again.`,
          );
        }
        setState("error");
        return;
      }

      setStats(s);
      setState("done");
    } catch (e) {
      setError(String(e));
      setState("error");
    }
  }

  const filtered = useMemo(() => {
    if (!query.trim()) return apps;
    const q = query.toLowerCase();
    return apps.filter((a) => a.name.toLowerCase().includes(q) || a.uninstall_name.toLowerCase().includes(q));
  }, [apps, query]);

  return (
    <div className="fade-in" style={{ flex: 1, overflowY: "auto", padding: "32px 28px 28px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>Uninstaller</h1>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
          Remove apps and every file they leave behind — preferences, caches, launch agents.
        </p>
      </div>

      {state === "loading" && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 30 }}>
          <span className="spin">◎</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Scanning installed apps…</span>
        </div>
      )}

      {(state === "list") && (
        <>
          <div style={{ marginBottom: 16 }}>
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${apps.length} apps`}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: 10,
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                color: "var(--text-primary)",
                fontSize: 13,
                outline: "none",
              }}
            />
          </div>

          <div className="card" style={{ overflow: "hidden", padding: 0 }}>
            {filtered.length === 0 ? (
              <div style={{ padding: 32, textAlign: "center", color: "var(--text-secondary)", fontSize: 13 }}>
                No apps match "{query}"
              </div>
            ) : (
              <div style={{ maxHeight: "calc(100vh - 260px)", overflowY: "auto" }}>
                {filtered.map((app) => (
                  <button
                    key={app.bundle_id}
                    onClick={() => pickApp(app)}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      background: "none",
                      border: "none",
                      borderBottom: "1px solid var(--border)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      color: "var(--text-primary)",
                      transition: "background 0.1s ease",
                      textAlign: "left",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-hover)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 6,
                        background: "var(--bg-hover)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 14,
                        fontWeight: 700,
                        color: "var(--text-secondary)",
                        flexShrink: 0,
                      }}
                    >
                      {app.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {app.name}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {app.bundle_id}
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{app.size}</div>
                      <div className="stat-badge" style={{ background: "var(--bg-hover)", color: sourceColor(app.source), marginTop: 2 }}>
                        {app.source}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {state === "preview" && selected && (
        <>
          <div className="card" style={{ padding: 16, marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  background: "var(--bg-hover)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                  fontWeight: 700,
                  color: "var(--text-secondary)",
                }}
              >
                {selected.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{selected.name}</div>
                <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{selected.path} · {selected.size}</div>
              </div>
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {previewLines.length === 0 ? "Scanning files…" : `${previewLines.length} files will be removed`}
            </div>
            {previewLines.length === 0 ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0" }}>
                <span className="spin">◎</span>
                <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}>Loading preview</span>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 2, maxHeight: 240, overflowY: "auto" }}>
                {previewLines.map((line, i) => (
                  <div key={i} style={{ fontSize: 11, color: "var(--text-secondary)", fontFamily: "ui-monospace, monospace", padding: "1px 0" }}>
                    {line}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={() => { setState("list"); setSelected(null); setPreviewLines([]); }}
              style={{ padding: "9px 18px", borderRadius: 8, background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)", cursor: "pointer", fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              onClick={confirm}
              disabled={previewLines.length === 0}
              style={{ padding: "9px 20px", borderRadius: 8, background: previewLines.length === 0 ? "var(--bg-card)" : "var(--accent-red)", border: "none", color: "#fff", cursor: previewLines.length === 0 ? "default" : "pointer", fontSize: 13, fontWeight: 600 }}
            >
              Uninstall {selected.name}
            </button>
          </div>
        </>
      )}

      {state === "uninstalling" && selected && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 30 }}>
          <span className="spin">◎</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Removing {selected.name}…</span>
        </div>
      )}

      {state === "done" && selected && (
        <CompletionCard
          title={`${selected.name} is gone`}
          subtitle="The app and all its associated files have been removed."
          stats={stats || undefined}
          itemsLabel="Files removed"
          freedLabel="Space freed"
          onDone={() => { setSelected(null); setPreviewLines([]); setStats(null); loadApps(); }}
        />
      )}

      {state === "error" && (
        <div style={{ paddingTop: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, maxWidth: 480, margin: "0 auto" }}>
          <div style={{ width: 48, height: 48, borderRadius: 24, background: "color-mix(in srgb, var(--accent-orange) 16%, transparent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, color: "var(--accent-orange)" }}>
            !
          </div>
          <div style={{ fontSize: 14, color: "var(--text-primary)", textAlign: "center", whiteSpace: "pre-wrap", lineHeight: 1.55 }}>
            {error}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => { setSelected(null); setPreviewLines([]); setError(""); setState("list"); }} style={{ padding: "8px 18px", borderRadius: 8, background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)", cursor: "pointer", fontSize: 13 }}>
              Back to list
            </button>
            <button onClick={loadApps} style={{ padding: "8px 18px", borderRadius: 8, background: "var(--accent-blue)", border: "none", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
              Refresh
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function bytesFromSize(size: string): number {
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
