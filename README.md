# ZeroxStore

This repository has two parts:

- **Web edition** (`src/`) — the ZeroxStore homebrew catalog site, a Vite + React + TypeScript app. See [Web edition](#web-edition) below.
- **PS5 package** — the console build (`eboot.bin`, helper `.elf`s, `data/`, `notices/`). Described in the lower half of this file.

## Web edition

A catalog of legal, authorized, freely distributable PS5 homebrew. Every catalog
entry is original sample data written in the shape of a real listing, and every
download action is a labelled simulation: nothing is transferred, no network
request is made, and no installer is produced. No commercial game files, no
BIOS files, no leaked content, and no official affiliation with any console
manufacturer. All artwork is generated from the interface's own geometry.

### Stack

Vite 5, React 18, TypeScript 5 — React is the only runtime dependency. Build
output is static (`dist/`), so the site runs anywhere static files are served.
Routes are hash-based, which keeps deep links and reloads working on a static
host. State (library, demo queue, display settings) persists in
`localStorage`.

### Run

```bash
npm install
npm run dev        # local dev server
npm run build      # typecheck + production build to dist/
npm run preview    # serve the production build
```

### Screens

- **Home** — rotating featured hero (pauses on hover/focus), recently updated, categories, editors' shelf, queue preview.
- **Catalog** — search, category / firmware / release-status filters, sort, all stored in the URL; skeleton loading state; separate empty states for "no matches" and "empty catalog".
- **Item detail** — specification, compatibility block, features, release notes, related titles, demo queue and library actions.
- **Library** — saved titles with total size; remove and queue actions; empty state.
- **Queue** — simulated transfers (queued → transferring → demo complete) with pause/resume/remove; persists across reloads.
- **Settings** — motion, glass intensity, density, text size, controller navigation, data reset, and an about page covering the legal framing above.

### Navigation

Keyboard: arrows/WASD move spatial focus once something is focused (before
that, arrows scroll the page as usual), `Enter`/`Space` activate, `Esc` steps
back a screen, `/` jumps to catalog search. Controller: d-pad or left stick
moves, cross activates, circle steps back. `prefers-reduced-motion` is honoured
automatically and can be forced in Settings.

---

# ZeroxStore v2.1.0 (PS5)

# ZeroxStore v2.1.0

**ZeroxStore** (`PPSA99059`) is a **PS5 Homebrew Game Store** rebuilt with a **Premium Liquid Glass** UI/UX, a **Persistent Download Storage** engine, and **Smart HTTP Range Resume**.

## What's New in v2.1.0

- **Premium Liquid Glass UI/UX**: Multi-layer frosted glass cards, deep midnight sapphire canvas (`#050811`) with ambient radial lighting, specular reflections, glowing focus rings, redesigned v2.1.0 Liquid Glass welcome splash, cinematic hero scrims, and an **About v2.1.0** tab in Settings.
- **Smart Download Command Dashboard**: Displays Active / Paused / Completed counts, Saved Volume, Live Speed & Peak Speed, ETA, Connection & Persistence status (`Protected`), drive storage pills, and animated 10px cyan/blue progress bars with live percentage (`%`).
- **Persistent Download System (Survives Console Power-Off)**:
  - Atomic queue checkpoints (`downloads.json` + `.tmp` + `.bak`) plus redundant per-drive `.zerox-queue.json` mirrors written with `sync: true`.
  - Startup disk reconciliation verifies `.part`, `.resume`, and multi-part volumes directly from disk so progress is never lost even on sudden power cuts or repeated console reboots.
- **Smart HTTP Range Resume**:
  - Validates partial files (rejecting corrupt HTML error headers) and probes `Range: bytes=0-0` (`206 Partial Content`) before resuming.
  - Automatically refreshes expired hoster links while preserving `.part` files on disk, and safely handles servers that do not support HTTP Range.
- **IDM Scheduler, Auto-Retry & Audio Toggle**:
  - Built-in **Download Scheduler (IDM)** with Start/Stop hour controls and configurable disconnect auto-retries (`0`, `3`, `5`, `10`, `20`, `Inf`) in **Settings -> Downloads**.
  - **Store Music (BGM)** on/off toggle in **Settings -> Sound**.

## Verification & Automated Tests

Run the automated Persistent Download & Smart Resume suite (executes the extracted `eboot.bin` queue engine against a real local filesystem and real `HTTP 206` / `200` / `403` Range server):

```bash
node tests/persistent-download.test.mjs
```

Verified scenarios:
1. **Abrupt App Close (~37%)**: Closes mid-download, boots fresh engine from disk, resumes from `>=37%`, verifies exact SHA-256.
2. **Sudden Console Power-Off (~63% x 3 Reboots)**: Simulates 3 consecutive cold restarts without flush, reconciles `.part` on disk, completes with exact SHA-256.
3. **Network Disconnect Mid-Stream**: Destroys TCP socket mid-transfer, preserves `.part`, auto-retries, completes with exact SHA-256.
4. **Concurrent Multi-Download Recovery**: Verifies active, manually paused, and queued downloads retain exact independent states across restarts.
5. **Smart Resume & IDM Scheduler**: Verifies expired `HTTP 403` signed-URL refresh without deleting `.part`, non-Range `HTTP 200` detection/fallback, and IDM time-window gating.

## Installation (PS5)

1. Download **`ZeroxStore.exfat`** from the [Latest Release](https://github.com/amirabbas91a/ZeroxStore/releases/latest) (once built & uploaded for `v2.1.0`).
2. Transfer it to your PS5 and mount/install using ShadowMount or Itemzflow (or copy the root folder directly).

## Credits

- Built upon the open-source [B4ckd0orl/Padrino-Store](https://github.com/B4ckd0orl/Padrino-Store) project.
