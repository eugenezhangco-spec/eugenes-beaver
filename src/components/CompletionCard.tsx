import { OperationStats } from "../hooks/useMo";

interface CompletionCardProps {
  title: string;
  subtitle?: string;
  stats?: OperationStats;
  showFreed?: boolean;
  showItems?: boolean;
  itemsLabel?: string;
  freedLabel?: string;
  highlightDetail?: string;
  onDone: () => void;
  doneLabel?: string;
}

function StatBlock({ label, value, color = "var(--text-primary)" }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ textAlign: "center", padding: "0 18px" }}>
      <div style={{ fontSize: 28, fontWeight: 700, color, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 4 }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
        {label}
      </div>
    </div>
  );
}

export function CompletionCard({
  title,
  subtitle,
  stats,
  showFreed = true,
  showItems = true,
  itemsLabel = "Items",
  freedLabel = "Freed",
  highlightDetail,
  onDone,
  doneLabel = "Done",
}: CompletionCardProps) {
  const hasItems = stats && stats.items > 0;
  const hasFreed = stats && stats.freedBytes > 0;

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 32, gap: 18, maxWidth: 460, margin: "0 auto" }}>
      {/* Hero check */}
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          background: "color-mix(in srgb, var(--accent-green) 16%, transparent)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 36,
          color: "var(--accent-green)",
          fontWeight: 600,
        }}
      >
        ✓
      </div>

      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.025em", marginBottom: 4 }}>
          {title}
        </div>
        {subtitle && (
          <div style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: 360 }}>{subtitle}</div>
        )}
      </div>

      {/* Hero number */}
      {hasFreed && showFreed && (
        <div style={{ textAlign: "center", padding: "8px 0" }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: "var(--accent-green)", letterSpacing: "-0.04em", lineHeight: 1 }}>
            {stats!.freed}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
            recovered from your Mac
          </div>
        </div>
      )}

      {!hasFreed && hasItems && showItems && (
        <div style={{ textAlign: "center", padding: "8px 0" }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: "var(--accent-blue)", letterSpacing: "-0.04em", lineHeight: 1 }}>
            {stats!.items}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
            {itemsLabel.toLowerCase()} processed
          </div>
        </div>
      )}

      {/* Stat row when both are present */}
      {hasFreed && hasItems && showItems && showFreed && (
        <div className="card" style={{ display: "flex", padding: "18px 0", width: "100%", justifyContent: "space-around" }}>
          <StatBlock label={itemsLabel} value={`${stats!.items}`} />
          <div style={{ width: 1, background: "var(--border)" }} />
          <StatBlock label={freedLabel} value={stats!.freed} color="var(--accent-green)" />
        </div>
      )}

      {highlightDetail && (
        <div style={{ fontSize: 12, color: "var(--text-tertiary)", textAlign: "center", maxWidth: 380, lineHeight: 1.5 }}>
          {highlightDetail}
        </div>
      )}

      {/* Trash hint */}
      {hasFreed && (
        <div style={{ fontSize: 11, color: "var(--text-tertiary)", textAlign: "center" }}>
          Files were moved to Trash · empty Trash to fully reclaim space
        </div>
      )}

      <button
        onClick={onDone}
        style={{
          marginTop: 4,
          padding: "10px 32px",
          borderRadius: 22,
          background: "var(--accent-blue)",
          border: "none",
          color: "#fff",
          cursor: "pointer",
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: "-0.01em",
        }}
      >
        {doneLabel}
      </button>
    </div>
  );
}
