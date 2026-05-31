import { ReactNode } from "react";
import { NavPage } from "../types/mole";

interface SidebarProps {
  active: NavPage;
  onNav: (page: NavPage) => void;
}

interface NavItem {
  page: NavPage;
  label: string;
  icon: ReactNode;
}

const ICON_SIZE = 16;
const stroke = { stroke: "currentColor", strokeWidth: 1.5, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "System",
    items: [
      {
        page: "dashboard",
        label: "Overview",
        icon: (
          <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 16 16">
            <rect x="2" y="2" width="5" height="5" rx="1" {...stroke} />
            <rect x="9" y="2" width="5" height="5" rx="1" {...stroke} />
            <rect x="2" y="9" width="5" height="5" rx="1" {...stroke} />
            <rect x="9" y="9" width="5" height="5" rx="1" {...stroke} />
          </svg>
        ),
      },
      {
        page: "optimize",
        label: "Maintenance",
        icon: (
          <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 16 16">
            <path d="M8 2v2M8 12v2M2 8h2M12 8h2M3.5 3.5l1.5 1.5M11 11l1.5 1.5M3.5 12.5l1.5-1.5M11 5l1.5-1.5" {...stroke} />
            <circle cx="8" cy="8" r="2" {...stroke} />
          </svg>
        ),
      },
    ],
  },
  {
    title: "Cleanup",
    items: [
      {
        page: "clean",
        label: "Smart Clean",
        icon: (
          <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 16 16">
            <path d="M8 2l1.4 3.6L13 7l-3.6 1.4L8 12l-1.4-3.6L3 7l3.6-1.4L8 2z" {...stroke} />
            <path d="M12.5 2.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5.5-1.2z" {...stroke} />
          </svg>
        ),
      },
      {
        page: "uninstall",
        label: "Uninstaller",
        icon: (
          <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 16 16">
            <rect x="3" y="4" width="10" height="10" rx="1.5" {...stroke} />
            <path d="M5 4V3a2 2 0 012-2h2a2 2 0 012 2v1M2 4h12M6.5 7.5v3.5M9.5 7.5v3.5" {...stroke} />
          </svg>
        ),
      },
      {
        page: "installer",
        label: "Installers",
        icon: (
          <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 16 16">
            <path d="M3 4l2-2h6l2 2v8.5a1.5 1.5 0 01-1.5 1.5h-7A1.5 1.5 0 013 12.5V4z" {...stroke} />
            <path d="M6.5 8l1.5 1.5L11 6" {...stroke} />
          </svg>
        ),
      },
    ],
  },
  {
    title: "Storage",
    items: [
      {
        page: "disk",
        label: "Disk Space",
        icon: (
          <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="6" {...stroke} />
            <path d="M8 8L8 2A6 6 0 0114 8L8 8z" {...stroke} />
          </svg>
        ),
      },
      {
        page: "dev",
        label: "Dev Tools",
        icon: (
          <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 16 16">
            <path d="M5 11L2 8l3-3M11 11l3-3-3-3M9.5 4l-3 8" {...stroke} />
          </svg>
        ),
      },
    ],
  },
];

function MoleLogo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" style={{ flexShrink: 0 }}>
      <defs>
        <radialGradient id="bv-body" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F4B89A" />
          <stop offset="100%" stopColor="#C77B6E" />
        </radialGradient>
        <radialGradient id="bv-snout" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBE6DE" />
          <stop offset="100%" stopColor="#F2D0C5" />
        </radialGradient>
      </defs>

      {/* paddle tail behind body */}
      <ellipse
        cx="22.5"
        cy="21"
        rx="3.2"
        ry="1.6"
        fill="#9A5147"
        transform="rotate(25 22.5 21)"
        opacity="0.85"
      />

      {/* tiny round ears */}
      <circle cx="8.5" cy="7.5" r="1.7" fill="url(#bv-body)" />
      <circle cx="19.5" cy="7.5" r="1.7" fill="url(#bv-body)" />
      <circle cx="8.5" cy="7.5" r="0.7" fill="#FBE6DE" />
      <circle cx="19.5" cy="7.5" r="0.7" fill="#FBE6DE" />

      {/* round chubby body */}
      <circle cx="14" cy="15" r="10" fill="url(#bv-body)" />

      {/* lighter snout/face */}
      <ellipse cx="14" cy="17" rx="6" ry="4.4" fill="url(#bv-snout)" />

      {/* happy closed crescent eyes */}
      <path
        d="M9 12.5 Q10.4 14 11.8 12.5"
        stroke="#3A2424"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M16.2 12.5 Q17.6 14 19 12.5"
        stroke="#3A2424"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />

      {/* round nose */}
      <ellipse cx="14" cy="16" rx="1" ry="0.75" fill="#3A2424" />

      {/* two iconic front teeth */}
      <rect
        x="12.95"
        y="17"
        width="1.05"
        height="2.7"
        rx="0.25"
        fill="#FFFFFF"
        stroke="#3A2424"
        strokeWidth="0.3"
      />
      <rect
        x="14.05"
        y="17"
        width="1.05"
        height="2.7"
        rx="0.25"
        fill="#FFFFFF"
        stroke="#3A2424"
        strokeWidth="0.3"
      />

      {/* blush cheeks */}
      <ellipse cx="6.8" cy="16.4" rx="1.4" ry="0.9" fill="#F49BA8" opacity="0.55" />
      <ellipse cx="21.2" cy="16.4" rx="1.4" ry="0.9" fill="#F49BA8" opacity="0.55" />

      {/* sparkle */}
      <path d="M3 6 L3.5 7.2 L4.7 7.7 L3.5 8.2 L3 9.4 L2.5 8.2 L1.3 7.7 L2.5 7.2 Z" fill="#FFD3D3" />
    </svg>
  );
}

export function Sidebar({ active, onNav }: SidebarProps) {
  return (
    <aside
      data-tauri-drag-region
      className="flex flex-col"
      style={{
        width: 220,
        minWidth: 220,
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
        height: "100vh",
        flexShrink: 0,
      }}
    >
      <div data-tauri-drag-region style={{ height: 32 }} />

      <div
        data-tauri-drag-region
        style={{ padding: "4px 16px 16px" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <MoleLogo />
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em", lineHeight: 1.1 }}>
              Eugene's Beaver
            </div>
            <div style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 2 }}>
              made with love
            </div>
          </div>
        </div>
      </div>

      <nav style={{ padding: "8px 8px", flex: 1, overflowY: "auto" }}>
        {NAV_GROUPS.map((group) => (
          <div key={group.title} style={{ marginBottom: 14 }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 600,
                color: "var(--text-tertiary)",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                padding: "6px 10px 4px",
              }}
            >
              {group.title}
            </div>
            {group.items.map((item) => (
              <button
                key={item.page}
                className={`nav-item ${active === item.page ? "active" : ""}`}
                style={{ width: "100%", border: "none", background: "none", textAlign: "left", marginBottom: 1 }}
                onClick={() => onNav(item.page)}
              >
                <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 18, height: 18 }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
        <div style={{ fontSize: 10, color: "var(--text-tertiary)" }}>v0.3 · for you</div>
        <div style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 2 }}>Powered by tw93/mole</div>
      </div>
    </aside>
  );
}
