## Version 1.1 · 13 December 2026

A SeedLog receipt records version, date, additions and preserved count. Main and Milestone use a main ID, Mission.source references a template and claim IDs reference Challenge records. Habit check-ins carry no XP. Existing IDs and tombstones take priority over the new library. See PERSONALIZATION.md for group counts.

# IndexedDB version 1

Database **evolve** has a records object store keyed by id and meta keyed by version. The initial upgrade creates both. Future format changes belong in the openDB upgrade handler with an oldVersion guard and corresponding import migrations. Backup version 1 carries the records array.

| Record | Relationship |
| --- | --- |
| Settings, Preferences, Day | Single profile, last context and per-date override |
| Goal | Parent points to Goal. Numeric, OR, manual milestone, recurring, linked mission, creator and CGPA measures |
| Mission | Goal, optional Requires mission, source record, recurrence origin and completion event |
| Timer, Session, Delay | task points to Mission. Only one live timer |
| Event | XP and coins reference task or reward purchase. reversal references an earlier event |
| Career, Project, Application | Weekly evidence, project status and placement or internship records |
| Academics | Subject with semester label, credits and optional points |
| Fitness | One group of identical sets per record. Exercise name groups estimates |
| Creator Studio, English | Manual publishing metrics and practice records |
| Books, Reading, Vault | Book, Project and Linked references. Reading can update the book page atomically |
| Journal, Decision, Bucket List, Vision, Inbox, Timeline | Private entries and optional goal references |
| Reward, Analytics, Alert | Catalog, screen-time records and reminder history |

Most records use UUIDs. Singletons and day overrides have stable keys. Each write stamps updated in epoch milliseconds and increments rev. Dates are local calendar strings. Normal deletion creates tombstones. Events are append-only through the UI. Restoring and erasing are destructive exceptions. No multi-user isolation or database-enforced foreign keys exist in this version.
