# EVOLVE personal library · version personal-1

## On Android

Use **EVOLVE.apk** in this project folder. It is a personalized, locally signed Android package, not a Play Store listing. It includes your profile and starter information. Keep the file private. No desktop database is bundled.

1. Connect the unlocked phone to the laptop with a data cable. Choose File transfer in the phone's USB options. Copy EVOLVE.apk to Download on the phone.
2. Open the file in the phone's file manager and choose Install. If prompted, grant installation permission only to that file manager for this installation, then disable that permission again. Keep Play Protect enabled. Respect any managed-device restrictions.
3. Launch EVOLVE from the app drawer. The phone needs a current Android System WebView. The package declares Android 8 or later. The APK has no Internet permission. The embedded app uses a local virtual HTTPS origin.
4. To bring your actual laptop data over, open the updated desktop build first. In Settings enter a passphrase with 12 or more characters and choose Encrypted backup. Copy that .enc file privately to your phone. In EVOLVE Settings enter the same passphrase and choose Restore backup. A restore replaces all records on the receiving device. Back up that device before replacing it. There is no automatic merge. Keep one primary device for daily edits.
5. For reminders open the bell and select Android permission, then enable alerts in preferences. Use Test reminder. The app checks while running. Android may suspend it in the background.

## Startup and preservation

Close old browser tabs and reopen http://localhost:4173 to let a previously cached service worker update. The new code applies defaults in the existing IndexedDB transaction. Settings → Personalization Center shows the actual first-run counts for the current database.

A new installation creates the original 12 goals and 24 career items, then adds the following 399 records plus a SeedLog receipt. Original career items remain available as a separate evidence tracker. The new learning roadmap appears at the top of Career.

| Library | Defaults |
| --- | --- |
| Main missions and intermediate milestones | 9 and 86 |
| Roadmap weeks, skills, portfolio and review projects | 24, 33 and 8 |
| Day blocks and first-week task pool | 32 and 38 |
| Weekly challenges including the initial boss, monthly challenges | 16 and 12 |
| Habits, achievement conditions and messages | 18, 15 and 12 |
| Exercise templates, content ideas and speaking prompts | 7, 30 and 20 |
| Suggested books, rewards, guided reviews and bucket list ideas | 12, 9, 4 and 14 |

The profile uses reported background, CGPA, birthday and interests. Money, bodyweight, future dates and completion totals are aspirations. Block and pool minutes are editable estimates. Blank evidence, zero counters and unchecked suggestions mean unrecorded. They do not certify a historical failure, health measurement or account baseline.

A stable record ID or matching normalized name in the same kind prevents reinsertion. Edited IDs and tombstones stay in place. Version receipts prevent replay, including after restoring a versioned backup. An intentionally erased empty store stays empty. Backups from before this migration initialize on their first updated load. Record counts here describe the clean test database, not a scan of a personal browser profile.

## Daily use

- Pick the mode next to the greeting and set productive minutes. The six standard templates budget 60, 180, 240, 60, 60 and 180 minutes for College, Holiday, Weekend, Examination, Placement and Content. Custom starts without a block. Add a Custom block in Settings if desired.
- The planner subtracts the buffer, protected minutes, timed work, untimed completions and open commitments. It reserves urgent academic and due revision slots, then fills from the selected mode. Three recent delays reduce new suggested time by 20 percent outside exams. A smaller time window can leave unused minutes. Sleep, gym and commuting are never added to the budget.
- First-week tasks become eligible one day at a time. Unfinished items stay in the pool while Week 1 is selected. Laptops are optional for paper-based exercises. Set laptop availability for spreadsheet and coding work. A suggestion becomes a saved mission when started, edited, postponed or completed. Unaccepted proposals do not become overdue records. The seven-day planner preview estimates availability and assumes prior suggested pool items were handled. Save a preview to commit it.
- Choose Missions → First seven days to schedule a specific exercise. Career → Roadmap lets you activate a different week or enter assessment evidence to pass or skip a week. Progression is user-confirmed. A topic is not mastered just because time passed.
- Expand a main mission in Goals. Select a milestone to edit its count, target or evidence. These are manual counters. Project 10K compares the better of the follower and view ratios. Enter past views once as baseline and log only additional views in published items. For an updated follower count use the latest edited published entry. Enter your own CGPA credits for a feasibility estimate.
- Weekly and monthly challenges have evidence fields and one claim per challenge ID. The first boss is worth 150 XP and 30 coins at default rates. A challenge is a separate outcome bonus. Its checklist does not generate additional XP. Recurring challenges rotate on week or month boundaries unless manually pinned. Use Edit evidence to modify an active challenge or the challenge library to activate another.
- Habit checks are free of XP. Matching completed missions, focus sessions, workouts and reading logs can satisfy related habits. The rolling score uses on-time completion among saved priority 4–5 tasks scheduled in the last 30 days. Titles use recorded evidence. SQL counts come from SQL solved on completed missions. Other conditions include planned training dates, timed task sessions of at least a minute, original published posts, mock interview logs and explicit project evidence.
- In Journal select a guided review. Review prompts and objective summaries are separate from your answers. No journal text is analyzed or sent out.

## Editing and recovery

Settings → Personalization Center has a skippable setup form, recommendation controls and a library selector. Select a record to edit or delete it. Choose Pool or Block and Add template for a new suggestion. Use Preview missing defaults to restore one item explicitly. Undo untouched defaults acts only on the selected group and skips edited or referenced items. It never reverses earned XP. Restore related parent and child groups separately. Use encrypted backup before bulk changes.

The notification library holds editable messages. Timing is in Edit preferences. Morning begins at 08:15, optional free-period time can be set to 13:00, evening starts at 20:30 and reflection at 23:15. Default quiet hours from 22:00 until 08:00 suppress the late reminder. Move it earlier if desired. Alerts start disabled and are limited to three per day. Some messages remain suggestions because their evidence conditions are not automatically assessed.

## Development

The data source is src/catalog.ts. src/starter.ts assigns the existing IDs and builds the typed library using src/extra.ts and src/model.ts. Append entries without reordering old ID positions. For a new release add a new versionTag, keep existing IDs and old receipts, and test migration against a copy of a previous database. Do not reuse deleted IDs. src/rolling.ts is the capacity and evidence engine. src/Personal.tsx integrates the dashboard and personal controls. Run npm.cmd run build, npm.cmd start, npm.cmd test and node checks.mjs. Run android/build.ps1 in PowerShell after a production build and then node apk-check.mjs. Local SDK files and the private signing key live outside the repository in the current user's LocalAppData EvolveBuild directory. The signing password is protected by Windows for this account. Retain the signing key for future updates. Never publish private seed files, the compiled build or signing materials.