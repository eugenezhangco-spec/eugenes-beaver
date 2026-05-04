# Eugene's Beaver

A cute, simple macOS app that keeps your Mac fast and clean. Built by Eugene with love.

Powered under the hood by [tw93/mole](https://github.com/tw93/mole) — a brilliant CLI tool that does the heavy lifting. This app wraps it in a friendly interface so you don't need to touch the terminal.

## What it does

- **Overview** — live system stats (CPU, memory, disk, battery, top processes)
- **Smart Clean** — find and remove cache files, browser data, logs to free up space
- **Uninstaller** — fully remove apps along with their leftover preferences and caches
- **System Maintenance** — rebuild Spotlight index, refresh font cache, reset DNS, more
- **Installer Cleanup** — remove old `.dmg` and `.pkg` installer files left in Downloads
- **Disk Space** — see where your storage is going, reveal large folders in Finder
- **Dev Tools** — clean up `node_modules`, build folders, target directories

## Install

1. Download `Eugene's Beaver.dmg` from the [Releases](../../releases) page
2. Open the `.dmg` and drag the app to your Applications folder
3. **First launch only:** macOS will say "the app is from an unidentified developer." Right-click the app in Applications → **Open** → click **Open** in the dialog
4. After that, double-click works forever

> macOS shows that warning because the app isn't paid-for-signed by Apple. That's normal for free indie apps.

## Requirements

- macOS on Apple Silicon (M1, M2, M3, M4, M5)
- That's it — no Homebrew, no terminal, no setup

## Built with

- [Tauri 2](https://tauri.app/) — the native shell
- [React 19](https://react.dev/) + [Tailwind CSS 4](https://tailwindcss.com/) — the UI
- [tw93/mole](https://github.com/tw93/mole) — the cleaning engine, bundled inside the app

## License

MIT for the wrapper code. See [src-tauri/mole/LICENSE](src-tauri/mole/LICENSE) for the bundled mole tool's license.
