import { useState, useEffect, useCallback } from "react";
import { MoStatus } from "../types/mole";
import { moStatus, fmtBytes } from "../hooks/useMo";

function HealthRing({ score }: { score: number }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color =
    score >= 80 ? "var(--accent-green)" : score >= 50 ? "var(--accent-orange)" : "var(--accent-red)";

  return (
    <div style={{ position: "relative", width: 120, height: 120 }}>
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--border)" strokeWidth="8" />
        <circle
          className="health-ring"
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ - dash}`}
          style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ fontSize: 26, fontWeight: 700, color, lineHeight: 1 }}>{score}</span>
        <span style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 2 }}>health</span>
      </div>
    </div>
  );
}

function MetricBar({ label, pct, value, color }: { label: string; pct: number; value: string; color: string }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 600 }}>{value}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
      </div>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div
      className="card"
      style={{ padding: "14px 16px", flex: 1 }}
    >
      <div style={{ fontSize: 11, color: "var(--text-tertiary)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 3 }}>{sub}</div>
      )}
    </div>
  );
}

export function Dashboard() {
  const [data, setData] = useState<MoStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const s = await moStatus();
      setData(s);
      setError(null);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 4000);
    return () => clearInterval(id);
  }, [refresh]);

  if (loading) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div className="spin" style={{ fontSize: 28, marginBottom: 12 }}>◎</div>
          <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>Loading system data…</div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 28, marginBottom: 12 }}>⚠</div>
          <div style={{ color: "var(--accent-red)", fontSize: 13 }}>{error || "Failed to load"}</div>
          <button
            onClick={refresh}
            style={{ marginTop: 12, padding: "6px 16px", borderRadius: 6, background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)", cursor: "pointer", fontSize: 13 }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const disk = data.disks[0];
  const battery = data.batteries?.[0];
  const net = data.network.find((n) => n.ip && n.ip.length > 0);
  const cpuPct = data.cpu.usage;
  const ramPct = data.memory.used_percent;
  const diskPct = disk?.used_percent ?? 0;

  const cpuColor = cpuPct > 80 ? "var(--accent-red)" : cpuPct > 50 ? "var(--accent-orange)" : "var(--accent-blue)";
  const ramColor = ramPct > 85 ? "var(--accent-red)" : ramPct > 65 ? "var(--accent-orange)" : "var(--accent-green)";
  const diskColor = diskPct > 85 ? "var(--accent-red)" : diskPct > 65 ? "var(--accent-orange)" : "var(--accent-green)";

  return (
    <div className="fade-in" style={{ flex: 1, overflowY: "auto", padding: "28px 24px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--text-primary)" }}>
            {data.hardware.model}
          </h1>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
            {data.hardware.cpu_model} · {data.hardware.os_version}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div className="live-dot" />
          <span style={{ fontSize: 11, color: "var(--text-tertiary)" }}>Live</span>
        </div>
      </div>

      {/* Health + quick stats row */}
      <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
        {/* Health card */}
        <div
          className="card"
          style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 24, minWidth: 260 }}
        >
          <HealthRing score={data.health_score} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
              {data.health_score_msg.split(":")[0]}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
              {data.health_score_msg.split(":")[1]?.trim()}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 8 }}>
              Up {data.uptime} · {data.procs} processes
            </div>
          </div>
        </div>

        {/* Quick stat cards */}
        <div style={{ display: "flex", gap: 12, flex: 1 }}>
          <StatCard label="CPU" value={`${cpuPct.toFixed(1)}%`} sub={`${data.cpu.core_count} cores`} />
          <StatCard label="Memory" value={`${ramPct.toFixed(0)}%`} sub={fmtBytes(data.memory.used) + " used"} />
          <StatCard label="Disk" value={`${diskPct.toFixed(0)}%`} sub={fmtBytes(disk?.total - disk?.used) + " free"} />
          {battery && (
            <StatCard
              label="Battery"
              value={`${battery.percent}%`}
              sub={battery.status === "charging" ? "Charging" : `${battery.cycle_count} cycles`}
            />
          )}
        </div>
      </div>

      {/* Metrics + Processes */}
      <div style={{ display: "flex", gap: 16 }}>
        {/* Usage bars */}
        <div className="card" style={{ padding: "20px 20px", flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Resource Usage
          </div>
          <MetricBar label="CPU" pct={cpuPct} value={`${cpuPct.toFixed(1)}%`} color={cpuColor} />
          <MetricBar label="Memory" pct={ramPct} value={`${fmtBytes(data.memory.used)} / ${fmtBytes(data.memory.total)}`} color={ramColor} />
          <MetricBar label="Disk" pct={diskPct} value={`${fmtBytes(disk?.used)} / ${fmtBytes(disk?.total)}`} color={diskColor} />
          {data.memory.swap_total > 0 && (
            <MetricBar
              label="Swap"
              pct={(data.memory.swap_used / data.memory.swap_total) * 100}
              value={`${fmtBytes(data.memory.swap_used)} / ${fmtBytes(data.memory.swap_total)}`}
              color="var(--accent-orange)"
            />
          )}
          {net && (
            <div style={{ marginTop: 4, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
              <div style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500, marginBottom: 8 }}>Network · {net.name}</div>
              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ fontSize: 12, color: "var(--text-primary)" }}>↓ {(net.rx_rate_mbs * 8).toFixed(2)} Mbps</div>
                <div style={{ fontSize: 12, color: "var(--text-primary)" }}>↑ {(net.tx_rate_mbs * 8).toFixed(2)} Mbps</div>
              </div>
            </div>
          )}
        </div>

        {/* Top processes */}
        <div className="card" style={{ padding: "20px 20px", width: 260 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Top Processes
          </div>
          {data.top_processes.slice(0, 6).map((p) => (
            <div
              key={p.pid}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}
            >
              <div style={{ flex: 1, overflow: "hidden" }}>
                <div style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {p.name}
                </div>
                <div style={{ fontSize: 10, color: "var(--text-tertiary)" }}>PID {p.pid}</div>
              </div>
              <div style={{ textAlign: "right", marginLeft: 8 }}>
                <div style={{ fontSize: 12, color: p.cpu > 10 ? "var(--accent-orange)" : "var(--text-primary)", fontWeight: 600 }}>
                  {p.cpu.toFixed(1)}%
                </div>
                <div style={{ fontSize: 10, color: "var(--text-tertiary)" }}>{p.memory.toFixed(1)}% mem</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
