# Azeroth Survivors Save Format & Transfer Reference

> Hosted Save Inspector & official Windows `.rar` download: **[wowbrowsergame.co/download](https://wowbrowsergame.co/download)** · Gameplay & AddOns guide: **[wowbrowsergame.co/how-to-play](https://wowbrowsergame.co/how-to-play)**

## 1. Where Browser Saves Live

When playing at `https://wow.aethus.pl/`, browser progress is stored on that origin inside `localStorage`:

| Purpose | Storage Key | Notes |
| :--- | :--- | :--- |
| Active account save | `rogue.characters` | Primary exported payload when using **Options → Saves → Export Save**. |
| Rolling fallback backup | `rogue.characters.backup.1` | Automatically maintained fallback copy inside the same origin's `localStorage`. |

Notice that clearing browser site data for `wow.aethus.pl` wipes `localStorage`. Export an `AzerothSurvivors.sav` copy before clearing cache or switching devices.

## 2. Exported `.sav` Payload Checks

Valid `AzerothSurvivors.sav` exports typically look like one of two text structures (under 5 MB):

1. **Sealed Printable-ASCII Payload**: Single- or multi-line printable ASCII string exported directly from `rogue.characters`.
2. **Unsealed / Structured JSON Account Payload**: Well-formed JSON object (`{ ... }`) accepted cleanly by `JSON.parse()`.

Common failure cases caught by [`scripts/validate-save.mjs`](../scripts/validate-save.mjs) and [`index.html`](../index.html):
- Files smaller than 8 characters (empty or truncated copy-paste).
- Non-ASCII binary archives (accidentally selecting the 720 MB `AzerothSurvivorsWindowsNew.rar` archive instead of `AzerothSurvivors.sav`).

## 3. Transferring Saves Between Browser and Windows

1. On the source device:
   - **In-game:** Open **Options → Saves → Export Save** to download `AzerothSurvivors.sav`.
   - **If WebGPU froze before the menu opened:** Run the one-line `localStorage` rescue command from [README.md](../README.md) inside DevTools Console on `https://wow.aethus.pl/`.
2. On the destination PC/browser:
   - **Export any existing destination progress first**, because **Import Save** replaces the destination profile's local saves.
   - Launch Azeroth Survivors, open **Options → Saves → Import Save**, and select your `AzerothSurvivors.sav` file.

## 4. Difference Between `.sav` Saves and Browser `.zip` AddOns

- **Account Saves (`AzerothSurvivors.sav`)** track unlocks, characters, and Codex progress via `localStorage['rogue.characters']`.
- **Browser AddOns (`.zip`)** live separately in browser IndexedDB (`azeroth-survivors-addons`) under `/benilla-config/addons` and are installed via **Options → AddOns → Install AddOns** (the `.zip` folder must contain the matching `.toc` file without an extra wrapper directory). See [wowbrowsergame.co/how-to-play](https://wowbrowsergame.co/how-to-play) for details.
