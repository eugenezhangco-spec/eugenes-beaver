use std::io::Write;
use std::path::PathBuf;
use std::process::{Command, Stdio};
use tauri::Manager;

// Locate the bundled mo first (production), fall back to system mo (dev mode).
// In production the .app bundle puts our resources at <APP>/Contents/Resources/
// and Tauri's resource_dir() points there.
fn mo_binary(app: &tauri::AppHandle) -> PathBuf {
    if let Ok(resource_dir) = app.path().resource_dir() {
        let bundled = resource_dir.join("mole/bin/mole");
        if bundled.exists() {
            return bundled;
        }
    }

    let candidates = ["/opt/homebrew/bin/mo", "/usr/local/bin/mo", "/usr/bin/mo"];
    for path in candidates.iter() {
        if std::path::Path::new(path).exists() {
            return PathBuf::from(path);
        }
    }
    PathBuf::from("mo")
}

#[tauri::command]
async fn run_mo(app: tauri::AppHandle, args: Vec<String>) -> Result<String, String> {
    let output = Command::new(mo_binary(&app))
        .args(&args)
        .env(
            "PATH",
            "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin",
        )
        .output()
        .map_err(|e| format!("Failed to start mo: {}", e))?;

    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();

    if output.status.success() || !stdout.is_empty() {
        Ok(stdout)
    } else {
        Err(if stderr.is_empty() {
            "mo returned no output".to_string()
        } else {
            stderr
        })
    }
}

// Mole prompts "Proceed? [y/N]" on stdin, then a TUI prompt "Enter confirm, ESC cancel"
// that uses `read -r -s -n1`. We invoke via `sh -c` with an explicit pipe — that's the
// pattern the bundled mole was designed for and matches CLI usage exactly.
// We also explicitly set PATH so mole's helpers (du, awk, mdfind, etc.) are found
// even when the app is launched from Finder/Dock (which gives processes a minimal PATH).
#[tauri::command]
async fn run_mo_confirm(app: tauri::AppHandle, args: Vec<String>) -> Result<String, String> {
    let mo_path = mo_binary(&app);

    // Build a properly-escaped shell command:  printf 'y\n…' | 'mo' 'arg1' 'arg2' …
    let mut shell_cmd = String::from("printf 'y\\ny\\ny\\ny\\ny\\ny\\ny\\ny\\ny\\ny\\n' | ");
    shell_cmd.push_str(&shell_quote(&mo_path.to_string_lossy()));
    for arg in args.iter() {
        shell_cmd.push(' ');
        shell_cmd.push_str(&shell_quote(arg));
    }

    let output = Command::new("/bin/sh")
        .arg("-c")
        .arg(&shell_cmd)
        .env(
            "PATH",
            "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin",
        )
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .output()
        .map_err(|e| format!("Failed to start mo: {}", e))?;

    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();

    if output.status.success() || !stdout.is_empty() {
        Ok(stdout)
    } else {
        Err(if stderr.is_empty() {
            "mo returned no output".to_string()
        } else {
            stderr
        })
    }
}

fn shell_quote(s: &str) -> String {
    // Wrap in single quotes; escape any embedded single quotes as '\''
    let escaped = s.replace('\'', "'\\''");
    format!("'{}'", escaped)
}

#[tauri::command]
async fn analyze_disk() -> Result<String, String> {
    // Scan home directory top-level, then Library subdirs for the big hitters
    let script = r#"
        home="$HOME"
        {
            du -sh "$home"/Downloads 2>/dev/null
            du -sh "$home"/Documents 2>/dev/null
            du -sh "$home"/Desktop 2>/dev/null
            du -sh "$home"/Movies 2>/dev/null
            du -sh "$home"/Music 2>/dev/null
            du -sh "$home"/Pictures 2>/dev/null
            du -sh "$home"/.Trash 2>/dev/null
            du -sh "$home"/Library/Caches 2>/dev/null
            du -sh "$home"/Library/Logs 2>/dev/null
            du -sh "$home"/Library/Application\ Support 2>/dev/null
            du -sh "$home"/Library/Mail 2>/dev/null
            du -sh "$home"/Library/Containers 2>/dev/null
            du -sh "$home"/Library/Developer 2>/dev/null
            du -sh /Library/Caches 2>/dev/null
            du -sh /System/Library/Caches 2>/dev/null
        } | sort -rh | head -30
    "#;

    let output = Command::new("sh")
        .arg("-c")
        .arg(script)
        .output()
        .map_err(|e| format!("Failed to analyze disk: {}", e))?;

    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    if stdout.is_empty() {
        Err("No disk data returned".to_string())
    } else {
        Ok(stdout)
    }
}

// Read the last "<command> session ended" line from mole's operation log.
// This gives us authoritative stats (items, freed) regardless of stdout parsing quirks.
#[tauri::command]
async fn last_mo_session(command: String) -> Result<String, String> {
    let home = std::env::var("HOME").map_err(|_| "No HOME".to_string())?;
    let log_path = format!("{}/Library/Logs/mole/operations.log", home);
    let content = std::fs::read_to_string(&log_path)
        .map_err(|e| format!("Read log: {}", e))?;

    let needle = format!("{} session ended at", command);
    let last_line = content
        .lines()
        .rev()
        .find(|l| l.contains(&needle))
        .ok_or_else(|| format!("No {} session in log", command))?;

    Ok(last_line.to_string())
}

#[tauri::command]
async fn path_exists(path: String) -> bool {
    std::path::Path::new(&path).exists()
}

#[tauri::command]
async fn reveal_in_finder(path: String) -> Result<(), String> {
    Command::new("open")
        .arg("-R")
        .arg(&path)
        .spawn()
        .map_err(|e| format!("Failed to reveal: {}", e))?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![run_mo, run_mo_confirm, analyze_disk, reveal_in_finder, last_mo_session, path_exists])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
