export interface MoStatus {
  collected_at: string;
  host: string;
  platform: string;
  uptime: string;
  uptime_seconds: number;
  procs: number;
  hardware: {
    model: string;
    cpu_model: string;
    total_ram: string;
    disk_size: string;
    os_version: string;
    refresh_rate: string;
  };
  health_score: number;
  health_score_msg: string;
  cpu: {
    usage: number;
    per_core: number[];
    load1: number;
    load5: number;
    load15: number;
    core_count: number;
    p_core_count: number;
    e_core_count: number;
  };
  memory: {
    used: number;
    total: number;
    used_percent: number;
    swap_used: number;
    swap_total: number;
    cached: number;
  };
  disks: Array<{
    mount: string;
    used: number;
    total: number;
    used_percent: number;
    fstype: string;
    external: boolean;
  }>;
  trash_size: number;
  disk_io: {
    read_rate: number;
    write_rate: number;
  };
  network: Array<{
    name: string;
    rx_rate_mbs: number;
    tx_rate_mbs: number;
    ip: string;
  }>;
  batteries: Array<{
    percent: number;
    status: string;
    health: string;
    cycle_count: number;
    capacity: number;
  }>;
  thermal: {
    battery_temp: number;
    adapter_power: number;
  };
  top_processes: Array<{
    pid: number;
    name: string;
    cpu: number;
    memory: number;
  }>;
}

export interface CleanItem {
  description: string;
  size: string;
  count: string;
}

export interface CleanCategory {
  name: string;
  items: CleanItem[];
}

export type NavPage = "dashboard" | "clean" | "uninstall" | "optimize" | "installer" | "disk" | "dev";

export interface InstalledApp {
  name: string;
  bundle_id: string;
  source: string;
  uninstall_name: string;
  path: string;
  size: string;
}
