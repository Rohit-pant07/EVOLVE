## Version 1.1 · 13 December 2026

The Android host serves packaged assets through an intercepted virtual origin and requests no Internet permission. Its bridge offers local file export and foreground notification controls. The web service worker is disabled in this host. The existing IndexedDB transaction installs versioned personalization before React renders. See PERSONALIZATION.md.

# Local architecture

The browser owns one data store. Vite bundles the React UI, Inter font, original SVG artwork and generated icon sizes. build.mjs enumerates the output into a versioned service worker cache. Navigations use cached HTML. Same-origin build assets ignore Vary differences between install fetches and module requests.

- src/model.ts defines form schemas, defaults and the editable roadmap. src/private.ts holds the private local seed.
- src/main.tsx owns views, form actions and transactions. A timer stores start timestamp and seconds already used. Display ticks never increment the saved counter.
- src/engine.ts contains pure functions for task selection, grades, awards and leveling. A 45-minute non-splittable task fails a 30-minute window before urgency is considered. The score adds six weighted factors. Edit weights in preferences.
- src/db.ts atomically commits record changes and a new version token. With two writers the stale transaction refuses to commit. A BroadcastChannel refreshes idle tabs. Editors retain their draft and warn of conflict.
- src/transfer.ts implements local calendar export and optional AES-GCM encryption with a per-file random salt and IV and a PBKDF2-derived key.

No backend is required. For multiple devices introduce authenticated per-user records, an operation outbox, idempotency keys, tombstones, server-side authorization and explicit conflict resolution before enabling remote writes. Keep external credentials server-side.
