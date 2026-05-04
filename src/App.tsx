import { useState } from "react";
import "./App.css";
import { NavPage } from "./types/mole";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { SmartClean } from "./components/SmartClean";
import { AppUninstaller } from "./components/AppUninstaller";
import { SystemMaintenance } from "./components/SystemMaintenance";
import { InstallerCleanup } from "./components/InstallerCleanup";
import { DiskAnalysis } from "./components/DiskAnalysis";
import { DevCleanup } from "./components/DevCleanup";

const PAGE_TITLES: Record<NavPage, string> = {
  dashboard: "Overview",
  optimize: "System Maintenance",
  clean: "Smart Clean",
  uninstall: "Uninstaller",
  installer: "Installer Cleanup",
  disk: "Disk Space",
  dev: "Dev Tools",
};

function App() {
  const [page, setPage] = useState<NavPage>("dashboard");

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "var(--bg-primary)" }}>
      <Sidebar active={page} onNav={setPage} />
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div
          className="drag-region"
          style={{
            height: 38,
            display: "flex",
            alignItems: "center",
            paddingLeft: 24,
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--text-tertiary)", letterSpacing: "-0.005em" }}>
            {PAGE_TITLES[page]}
          </span>
        </div>

        <div style={{ flex: 1, overflow: "hidden", display: "flex" }}>
          {page === "dashboard" && <Dashboard />}
          {page === "optimize" && <SystemMaintenance />}
          {page === "clean" && <SmartClean />}
          {page === "uninstall" && <AppUninstaller />}
          {page === "installer" && <InstallerCleanup />}
          {page === "disk" && <DiskAnalysis />}
          {page === "dev" && <DevCleanup />}
        </div>
      </main>
    </div>
  );
}

export default App;
