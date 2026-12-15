# Version 1.1 · personalization and Android

The desktop build and local EVOLVE.apk are ready. Read PERSONALIZATION.md first. Phase 3–5 work includes a versioned starter library, 399 defaults plus receipt, adaptive planning, challenge claims, settings and signed Android packaging. Rebuild with npm.cmd run build and ./android/build.ps1 then run npm.cmd test, node checks.mjs and node apk-check.mjs against localhost port 4173. All passed. APK v2 and v3 signatures verified. Existing real browser data migrates on next updated launch. Shared sync, physical-device verification and deeper automatic milestone tracking remain open. Never distribute the personal package or signing key publicly.

# Session handoff · 13 December 2026

**Current phase** Local release candidate for the daily workflow. Phases 1–3 have working core flows, with selected planning, PWA, backup and testing work from phases 4–6. The full specification remains open.

**Run** Open http://localhost:4173 on this laptop. After reboot use Start EVOLVE.cmd. Rebuild from PowerShell using `npm.cmd run build`, serve with `npm.cmd start` and test in another terminal using `npm.cmd test`. Use the same browser profile and localhost origin for saved records.

**Implemented** Responsive dashboard, editable profile and goals, context-aware recommendations, weekly schedule preview, Free Period, focus timer, reversible XP, rewards, attributes, personal record editors, grade and workout calculations, analytics, reminders, local backups and offline shell.

**Decisions** Keep IndexedDB as the only live data store. Mission events award XP. Timers and independent activity logs do not award it separately. Local dates follow the configured time zone. All personal information stays on the local build. Never publish dist or private defaults.

**Tests** Production build succeeded. Edge passed mobile and desktop workflows, offline restart, tab propagation, notification registration and layout checks. Node passed grade, scoring, encryption and calendar assertions. See TESTING.md for limits.

**Next** Fix partial time accounting and protected intervals, test weekly balancing, expand runtime validation and recovery, split route components, then deepen personal modules and design authenticated offline sync. See KNOWN_ISSUES.md and ROADMAP.md.
