import { invoke } from "@tauri-apps/api/core";
import { MoStatus, CleanCategory, InstalledApp } from "../types/mole";

export async function moStatus(): Promise<MoStatus> {
  const raw = await invoke<string>("run_mo", { args: ["status"] });
  return JSON.parse(raw) as MoStatus;
}

export async function moCleanDryRun(): Promise<CleanCategory[]> {
  const raw = await invoke<string>("run_mo", { args: ["clean", "--dry-run"] });
  return parseCleanOutput(raw);
}

export async function moClean(): Promise<string> {
  return await invoke<string>("run_mo_confirm", { args: ["clean"] });
}

export async function moAnalyze(): Promise<string> {
  return await invoke<string>("run_mo", { args: ["analyze"] });
}

export async function moPurgeDryRun(): Promise<string> {
  return await invoke<string>("run_mo", { args: ["purge", "--dry-run"] });
}

export async function moPurge(): Promise<string> {
  return await invoke<string>("run_mo_confirm", { args: ["purge"] });
}

export async function moUninstall(appName: string): Promise<string> {
  return await invoke<string>("run_mo", { args: ["uninstall", appName, "--dry-run"] });
}

export async function moUninstallConfirm(appName: string): Promise<string> {
  return await invoke<string>("run_mo_confirm", { args: ["uninstall", appName] });
}

export async function moListApps(): Promise<InstalledApp[]> {
  const raw = await invoke<string>("run_mo", { args: ["uninstall", "--list"] });
  const start = raw.indexOf("[");
  const end = raw.lastIndexOf("]");
  if (start === -1 || end === -1) return [];
  try {
    return JSON.parse(raw.substring(start, end + 1));
  } catch {
    return [];
  }
}

export async function moOptimizeDryRun(): Promise<string> {
  return await invoke<string>("run_mo", { args: ["optimize", "--dry-run"] });
}

export async function moOptimize(): Promise<string> {
  return await invoke<string>("run_mo_confirm", { args: ["optimize"] });
}

export async function moInstallerDryRun(): Promise<string> {
  return await invoke<string>("run_mo", { args: ["installer", "--dry-run"] });
}

export async function moInstaller(): Promise<string> {
  return await invoke<string>("run_mo_confirm", { args: ["installer"] });
}

export async function revealInFinder(path: string): Promise<void> {
  await invoke("reveal_in_finder", { path });
}

// Read the most recent session-end log entry for a given command.
// Returns the parsed { items, freed } or zeros if missing.
export async function lastSessionStats(command: "clean" | "uninstall" | "optimize" | "installer" | "purge"): Promise<OperationStats> {
  try {
    const line = await invoke<string>("last_mo_session", { command });
    return parseStats(line);
  } catch {
    return { items: 0, freed: "0 B", freedBytes: 0 };
  }
}

const ANSI_RE = /\x1b\[[0-9;]*m/g;
const stripAnsi = (s: string) => s.replace(ANSI_RE, "");

export interface OperationStats {
  items: number;
  freed: string;
  freedBytes: number;
}

export function parseStats(raw: string): OperationStats {
  const stripped = stripAnsi(raw);

  // Pattern 1: "X items, YGB" (matches log session-end markers)
  let m = stripped.match(/(\d+)\s+items?,\s*([\d.]+\s*[KMGT]?B)/i);
  // Pattern 2: "Freed XGB | Items: Y" (clean output)
  if (!m) m = stripped.match(/Freed\s+([\d.]+\s*[KMGT]?B)\s*\|\s*Items:\s*(\d+)/i);
  // Pattern 3: "Potential space: XGB | Items: Y" (dry-run)
  if (!m) m = stripped.match(/Potential space:\s*([\d.]+\s*[KMGT]?B)\s*\|\s*Items:\s*(\d+)/i);
  // Pattern 4: "Would free XGB" or "freed XGB"
  if (!m) m = stripped.match(/(?:Would free|[Ff]reed)\s+([\d.]+\s*[KMGT]?B)/);

  let items = 0;
  let freed = "0 B";

  if (m) {
    if (m[1].match(/^\d+$/)) {
      items = parseInt(m[1]);
      freed = m[2] || "0 B";
    } else {
      freed = m[1];
      items = m[2] ? parseInt(m[2]) : 0;
    }
  }

  return { items, freed, freedBytes: bytesFromSize(freed) };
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

function parseCleanOutput(raw: string): CleanCategory[] {
  const lines = stripAnsi(raw).split("\n");
  const categories: CleanCategory[] = [];
  let current: CleanCategory | null = null;

  for (const line of lines) {
    const trimmed = line.trim();

    const catMatch = trimmed.match(/^[➤►▸]\s+(.+)$/);
    if (catMatch) {
      current = { name: catMatch[1].trim(), items: [] };
      categories.push(current);
      continue;
    }

    if (current && trimmed.startsWith("→")) {
      const content = trimmed.replace(/^→\s*/, "").trim();
      const sizeMatch = content.match(/^(.*?)\s+([\d.]+(?:GB|MB|KB|TB)\s+dry)$/i);
      const countMatch = content.match(/^(.*?)\s+(\d+\s+items?)/i);

      if (sizeMatch) {
        current.items.push({ description: sizeMatch[1].trim(), size: sizeMatch[2], count: "" });
      } else if (countMatch) {
        current.items.push({ description: countMatch[1].trim(), size: "", count: countMatch[2] });
      } else {
        current.items.push({ description: content, size: "", count: "" });
      }
    }
  }

  return categories.filter((c) => c.items.length > 0);
}

export function fmtBytes(bytes: number): string {
  if (bytes >= 1e12) return `${(bytes / 1e12).toFixed(1)} TB`;
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`;
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`;
  if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(1)} KB`;
  return `${bytes} B`;
}
