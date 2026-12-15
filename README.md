# EVOLVE

An offline-first personal planner for Windows browsers and Android. Turn long-term goals into small missions, find one that fits a free period, and track how much time you spend on it.

[Quick start](#quick-start) · [First mission](#plan-your-first-mission) · [Android and backups](#android-and-backups) · [Architecture](ARCHITECTURE.md)

## What can I do in 20 minutes?

Open **Free Period**, enter 20 minutes, and turn off **Laptop** if you only have your phone. EVOLVE uses the time and equipment requirements you set on each mission to suggest work that fits. Start a session to track time, then pause your work or mark the mission complete.

- **Goals** — Organize missions by ambition and define what finishing each one means.
- **Planner** — Move work between days and preview a seven-day plan before applying it.
- **Progress** — Log partial sessions, earn XP once per completed mission, and review your activity.
- **Offline access** — Reopen the cached browser app after the first load and service worker activation.

## Quick start

Use Node.js 22.16 or a compatible version with npm. From the repository root, run these commands in PowerShell.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Open [localhost:4173](http://localhost:4173) in Edge. A fresh clone starts with sample data. On Windows, double-click **Start EVOLVE.cmd** to restart the local server after setup.

Use the same browser profile, hostname and port each time. Each combination has its own storage. If a rebuild still shows an older version, close all EVOLVE tabs and reopen the dashboard.

## Plan your first mission

1. Choose a mode under your greeting. Enter productive minutes only. Protected time is deducted separately, and the default buffer is five minutes.
2. In **Goals**, select an ambition and choose **+ Mission**. Add a concrete outcome, duration, date and any equipment you need.
3. Find the mission in **Free Period** and press play. **End session** records the time and keeps the mission open. **Complete mission** finishes it and awards XP.
4. Reschedule unfinished work in **Planner**. On mobile, you can also edit the mission date directly.

## Android and backups

The Android app and browser keep separate local databases. There is no automatic sync or merge. The APK is excluded from Git. If you have a local build, follow the [Android installation and transfer guide](PERSONALIZATION.md).

**Restore replaces all records on the receiving device.** Back up that device first. To transfer data, create an encrypted backup in **Settings**, copy the file privately and restore it with the same passphrase.

Plain JSON exports can include deleted records, logs and journals. CSV and calendar exports cover mission details only. Keep a backup outside the project folder before clearing browser data.

## Development

EVOLVE uses React, TypeScript and Vite. IndexedDB stores local records, and a service worker caches the browser app.

- Run `npm.cmd run dev` for a development server with separate browser storage.
- With the preview server running and Edge installed, run `npm.cmd test` in another terminal. See the [testing guide](TESTING.md).
- For custom starter data, create `src/private.ts` with the profile, ambitions and reviewProjects exports shown in [defaults.ts](src/defaults.ts). For a custom library, copy [catalog.example.ts](src/catalog.example.ts) to `src/catalog.ts`. Rebuild after changes. Existing records are preserved.

Both override files are ignored by Git. Personalized bundles and APKs contain the configured defaults even after saved records are erased. Keep those builds private.

[Architecture](ARCHITECTURE.md) · [Database](DATABASE.md) · [Known issues](KNOWN_ISSUES.md) · [Roadmap](ROADMAP.md)
