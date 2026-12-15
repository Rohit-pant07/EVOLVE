## Version 1.1 · 13 December 2026

Additional suites passed on 13 December 2026. node checks.mjs verifies counts, dashboard links, empty achievements, offline restart, edited data, deleted defaults, XP preservation, undo and restore. node apk-check.mjs verifies 16 web assets extracted from EVOLVE.apk, simulated Android bridge, an Asia/Kolkata midnight rollover, 150 XP challenge claim, all mode budgets and external request absence. The Windows production build and npm.cmd test also passed. No physical Android runtime was connected.

# Test record

Run `npm.cmd run build`, keep `npm.cmd start` running, then use `npm.cmd test`. The suite uses a disposable Playwright Edge profile and the production service worker. Screenshots are local ignored files. Test records are separate from the normal browser.

| Check | Result |
| --- | --- |
| Weighted grade with 2 credits at 6 and 4 at 9 | 8.0, passed |
| Empty grades, missing activity | No invented results, passed |
| Equipment, dependency and duration filters | Passed |
| Goal → linked 10-minute mission, college budget 60 minus 5 | Passed |
| Dashboard timer duration, pause, reload, free period start, resume | Passed |
| Completion, reversal, redo, offline reload | 10 → 0 → 10 XP retained |
| Two workout entries, 1800 and 2100 kg | Passed |
| Update reading progress, spend earned coins, prevent second spend without balance | Passed |
| JSON backup, change data, restore previous page | Passed |
| Encrypted transfer round trip and calendar start string | Passed in Node |
| Second tab receives exactly one new mission | Passed within one browser |
| Notification visible to service worker with mission destination | Passed with granted permission |
| Dashboard width checks | Passed at 360, 390, 768, 1366 and 1920 px |
| Sidebar routes | Passed at 360 and 1366 px |

Desktop and mobile dashboard screenshots were visually reviewed. The browser test exercises representative controls. No full button matrix, physical phone, remote sync, OS banner, scheduled delivery, external accounts, launcher after reboot, drag-and-drop or seven-day conflict simulation has been certified.
