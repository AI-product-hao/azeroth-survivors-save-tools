# Azeroth Survivors Save Tools (.sav Inspector & Backup Rescue)

A 100% client-side, zero-dependency save file toolkit for **Azeroth Survivors** ([wow.aethus.pl](https://wow.aethus.pl/)): inspect exported `AzerothSurvivors.sav` files, verify payload structure and SHA-256 checksums, convert raw `localStorage` rescue strings into portable `.sav` backups, and back up progress before transferring between browser and desktop Windows builds.

> **Hosted Web Version (Zero Setup):** Use the live browser-local tool directly at **[WoW Browser Game Save Inspector & Windows Download](https://wowbrowsergame.co/download)** — also see the **[Custom Hero Launcher](https://wowbrowsergame.co/)** and **[WebGPU & HTTP 429 Troubleshooting Guide](https://wowbrowsergame.co/troubleshooting)**.

## How Azeroth Survivors Stores Progress

In the browser client (`https://wow.aethus.pl/`), account and character progress is persisted under two `localStorage` keys on that origin:

- Primary save slot: `localStorage['rogue.characters']`
- Rolling automatic backup: `localStorage['rogue.characters.backup.1']`

Using **Options → Saves → Export Save** writes `AzerothSurvivors.sav` to disk. Using **Options → Saves → Import Save** restores an exported `.sav` file in both the browser edition and the official Windows offline build (`AzerothSurvivorsWindowsNew.rar`).

> **Overwrite Warning:** Always export any existing progress on the destination browser profile or Windows PC **before** clicking **Options → Saves → Import Save**—importing replaces existing local saves on that device.

## Quick Start

### 1. Client-Side Web UI (`index.html`)

Open [`index.html`](./index.html) directly in any modern browser (`Chrome`, `Edge`, `Safari`, or `Firefox`). Nothing is uploaded to any server; all parsing and SHA-256 hashing run in browser memory.

- **Option A:** Drop or select an exported `AzerothSurvivors.sav` / `.txt` file (up to 5 MB) to inspect payload size, format (`Valid JSON Account Payload` vs `Sealed Azeroth Survivors Account String`), SHA-256 digest, and redacted preview.
- **Option B:** Paste a rescued `localStorage.getItem('rogue.characters')` string and download a timestamped `.sav` backup file.

### 2. Emergency 1-Line Browser Console Rescue

If WebGPU freezes before the in-game menu opens, open `https://wow.aethus.pl/`, press **F12** (or **Ctrl+Shift+I** / **Cmd+Opt+I**) → **Console**, paste the snippet below, and press **Enter** to export `AzerothSurvivors.sav` straight from `localStorage`:

```js
(() => { const s = localStorage.getItem('rogue.characters') || localStorage.getItem('rogue.characters.backup.1'); if (!s) return alert('No Azeroth Survivors save found in this browser origin.'); const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([s], { type: 'application/octet-stream' })), download: 'AzerothSurvivors.sav' }); document.body.append(a); a.click(); a.remove(); })();
```

### 3. Zero-Dependency Node.js CLI Validator (`scripts/validate-save.mjs`)

Requires Node.js 18+ (`node:fs`, `node:path`, `node:crypto` only—zero npm packages):

```bash
# Validate and print size, format, SHA-256 digest, and redacted preview
node scripts/validate-save.mjs /path/to/AzerothSurvivors.sav

# Validate and create a timestamped backup copy beside the source file
node scripts/validate-save.mjs /path/to/AzerothSurvivors.sav --backup
```

## Documentation & Related Guides

- [Save Format & Transfer Reference (`docs/save-format.md`)](./docs/save-format.md) — `localStorage` keys, sealed ASCII vs JSON structure checks, browser-to-Windows migration, and how saves differ from `.zip` AddOns.
- [Hosted Save Inspector & Official Windows Download](https://wowbrowsergame.co/download) — Zero-install web tool and direct developer `.rar` link.
- [WebGPU Black Screen & HTTP 429 Fixes](https://wowbrowsergame.co/troubleshooting) — Low-spec launch flags (`?pbr_lite=1&pipe_warm=0`), Render Scale tuning, and Firefox WebGPU memory notes.

## Disclaimer

Unofficial community fan utility. This repository does not host, copy, mirror, or modify any game binaries or assets. *World of Warcraft* and *Azeroth* are trademarks of Blizzard Entertainment. Not affiliated with Blizzard Entertainment or the Azeroth Survivors developers.
