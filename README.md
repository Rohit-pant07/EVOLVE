# EVOLVE

Offline-first personal planning for Windows browsers and Android. A clean clone uses sample data. Local profile and catalog overrides, compiled packages, and personal backups stay outside Git.

## Quick start

Use Node.js 22.16 or compatible. Run `npm ci`, `npm run build`, then `npm start`. Open http://localhost:4173. On Windows PowerShell use npm.cmd if needed.

To customize the initial data, create src/private.ts with exports for profile, ambitions and reviewProjects using src/defaults.ts as a guide. For a custom catalog copy src/catalog.example.ts to src/catalog.ts. Both override files are ignored. Rebuild after changes. Existing saved records are preserved. Never distribute a personalized build.

## Version 1.1 · 13 December 2026

Android and personalization are available in version 1.1. See [installation, transfer and library controls](PERSONALIZATION.md). A locally built EVOLVE.apk runs locally with a recent Android WebView. Browser and APK storage are independent.

## Local edition

A private Windows-first personal planner built with TypeScript, React, Vite and IndexedDB.

## Run

Open [the dashboard](http://localhost:4173) while the local server is running. Double-click **Start EVOLVE.cmd** after a reboot. Use the same browser profile and address each time. A different port, hostname or profile has its own empty data store.

For development use Node 22.16 or compatible, then run these commands in PowerShell.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Use a second terminal for `npm.cmd test` with Edge installed. `npm.cmd run dev` uses a separate development origin. Close all EVOLVE tabs after rebuilding so the new service worker can activate.

## First five minutes

1. Select the mode under your greeting. Enter productive minutes only. Protected time is an extra deduction. The default buffer is five minutes.
2. Open Goals, pick an ambition and press **+ Mission**. Give it an observable outcome, duration, date and any equipment requirements.
3. Use **Free Period** for a specific gap. Toggle Laptop off for mobile only. The play icon starts a session. End session logs time and leaves the mission open. Complete mission awards XP once.
4. Use Planner to move work. The seven-day command previews changes before applying them. On mobile edit a mission's date directly.
5. Use Settings to back up regularly and before clearing site data. Keep a protected copy outside this folder. Restore replaces the entire dataset. CSV and calendar files contain mission details only.

## Privacy

This is a personalized local build. Source defaults and the compiled bundle include personal information. Do not publish this folder. No outbound account integration, AI analysis or telemetry is configured. IndexedDB is accessible to the current browser profile. Erase records removes saved entries but leaves compiled defaults. Plain JSON exports include deleted records, logs and journals. Backups do not include the installed app itself.

After first online load and service worker activation, Edge can reopen the cached app offline. Use the browser install action when offered. A phone cannot connect to the PC's localhost. Responsive layouts are tested via emulation. A private secure origin and a data-transfer strategy are needed for standalone phone use.
