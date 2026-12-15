import { useState } from "react";
import { library, groups, versionTag } from "./starter";
import { shift, schemas, uid } from "./model";
import { evidence } from "./rolling";
import type { Row } from "./engine";
type Props = {
  rows: Row[];
  all: Row[];
  today: string;
  s: any;
  p: any;
  page: string;
  of: (k: string) => Row[];
  get: (id: string) => Row | undefined;
  go: (k: string) => void;
  edit: (k: string, t?: any) => void;
  save: (a: any[]) => Promise<boolean>;
  start: (t?: Row, n?: number) => void;
  complete: (t: Row) => void;
  dayEdit: () => void;
  active: Row[];
  ranked: any[];
  available: (d: string) => number;
};
const order = (a: Row, b: Row) =>
  a.id.localeCompare(b.id, "en", { numeric: true });
function current(of: Props["of"]) {
  return of("Roadmap")
    .filter((x) => !["Passed", "Skipped"].includes(x.Status))
    .sort(
      (a, b) =>
        Number(b.Status === "Proposed") - Number(a.Status === "Proposed") ||
        a.Week - b.Week,
    )[0];
}
function habits({ all, today, of, save }: Props) {
  const { done, sessions } = evidence(all, today);
  return of("Habit")
    .sort(order)
    .map((h) => {
      const from = h.Frequency === "Weekly" ? shift(today, -6) : today;
      const matched =
        done.some(
          (t) =>
            t.done >= from &&
            (h.Area
              ? t.Area === h.Area
              : h.Match &&
                h.Match.split("|").some((x: string) =>
                  t.Name.toLowerCase().includes(x.replace(".*", " the ")),
                )),
        ) ||
        (h.id === "starter-Habit-3" &&
          sessions.some((x) => x.Date === today)) ||
        (h.id === "starter-Habit-8" &&
          of("Fitness").some((x) => x.Date === today)) ||
        (h.id === "starter-Habit-5" &&
          of("Reading").some((x) => x.Date === today)) ||
        (h.id === "starter-Habit-4" &&
          of("Journal").some((x) => x.Date === today && x.Reflection));
      const check = of("CheckIn").find(
        (x) => x.habit === h.id && x.Date >= from,
      );
      return (
        <label className="toggle" key={h.id}>
          {h.Name}
          <input
            type="checkbox"
            checked={!!(matched || check)}
            disabled={!!matched}
            onChange={() =>
              save([
                check
                  ? { ...check, deleted: true }
                  : {
                      id: uid(),
                      kind: "CheckIn",
                      Name: h.Name,
                      Date: today,
                      habit: h.id,
                    },
              ])
            }
          />
        </label>
      );
    });
}
function MainList({ of, edit, s }: Props) {
  const posts = of("Creator Studio").filter((t) =>
    ["Published", "Analyzed"].includes(t.Stage),
  );
  const followers = posts[0]?.Followers || +s.FollowersBaseline,
    views = posts.reduce((n, t) => n + t.Views, +s.ViewsBaseline);
  return (
    <article>
      <h2>
        Main missions <small>{of("Main").length} tracks</small>
      </h2>
      {of("Main")
        .sort(order)
        .map((t) => {
          const children = of("Milestone")
            .filter((x) => x.main === t.id)
            .sort(order);
          const n = children.filter((x) => x.Current >= x.Target).length;
          return (
            <details key={t.id}>
              <summary>
                <b>
                  {t.Rank}　{t.Name}
                </b>
                <small>
                  {t.Area} · {t.Duration || t.Priority} · {n}/{children.length}{" "}
                  milestones
                </small>
              </summary>
              <p>{t.Objective}</p>
              {t.id === "starter-Main-4" && (
                <p>
                  {followers || views
                    ? Math.min(
                        100,
                        Math.max(followers / t.Target, views / t["OR target"]) *
                          100,
                      ).toFixed(1) + "%"
                    : "Baseline unrecorded"}{" "}
                  · {t.Target} followers OR {t["OR target"]} views
                </p>
              )}
              <button onClick={() => edit("Main", t)}>Edit track</button>
              {children.map((x) => (
                <div className="row" key={x.id}>
                  <button
                    className="plain grow"
                    onClick={() => edit(x.kind, x)}
                  >
                    {x.Current >= x.Target ? "✓ " : ""}
                    {x.Name}
                    <small>
                      {x.Current} / {x.Target} · Edit evidence
                    </small>
                  </button>
                  <button
                    onClick={() =>
                      edit("Mission", {
                        Name: x.Name,
                        main: t.id,
                        source: x.id,
                        Area:
                          [
                            "Career",
                            "Career",
                            "Academics",
                            "Fitness",
                            "Creator Studio",
                            "English",
                            "General",
                            "Books",
                            "General",
                          ][Number(t.id.split("-").pop())] || "General",
                      })
                    }
                  >
                    + Task
                  </button>
                </div>
              ))}
            </details>
          );
        })}
    </article>
  );
}
function Challenges(p: Props) {
  const { of, edit, complete, get, today, s } = p;
  const since = of("SeedLog")[0]?.Date || today;
  const now = new Date(today),
    then = new Date(since);
  const weekIndex = Math.max(
    0,
    Math.floor((now.valueOf() - then.valueOf()) / 604800000),
  );
  const monthIndex = Math.max(
    0,
    (now.getUTCFullYear() - then.getUTCFullYear()) * 12 +
      now.getUTCMonth() -
      then.getUTCMonth(),
  );
  const chosen = ["Weekly", "Monthly"].flatMap((cycle) => {
    const options = of("Challenge")
      .filter((t) => t.Cycle === cycle)
      .sort(order);
    const chosen = options.find((t) => t.Active);
    if (!chosen) return [];
    const offset = cycle === "Weekly" ? weekIndex : monthIndex;
    if (!offset || (chosen.rev > 1 && !get("claim-" + chosen.id)?.done))
      return [chosen];
    const idx = offset % options.length;
    const candidate = [...options.slice(idx), ...options.slice(0, idx)].find(
      (t) => !get("claim-" + t.id)?.done,
    );
    return candidate ? [candidate] : [];
  });
  const recent = of("Mission").filter(
    (t) => t.done >= shift(today, -6) && t.done <= today,
  );
  const weak = of("Skill").filter((t) => t.Status === "Needs revision");
  const delayed = of("Delay").filter(
    (t) => t.Date >= shift(today, -6) && t.Date <= today,
  );

  return (
    <article>
      <h2>Active challenges</h2>
      {chosen.map((t) => {
        const weekly = t.Cycle === "Weekly",
          award = weekly ? "Boss" : "Monthly";
        return (
          <div key={t.id}>
            <h4>
              {t.Cycle} · {s[award]} XP · {Math.floor(s[award] / 5)} coins
            </h4>
            <b>{t.Name}</b>
            <p>{t.Requirements}</p>
            <button onClick={() => edit("Challenge", { ...t, Active: true })}>
              Edit evidence
            </button>{" "}
            {get("claim-" + t.id)?.done ? (
              "Completed"
            ) : (
              <button
                disabled={!t.Evidence.trim()}
                onClick={() =>
                  complete({
                    kind: "Mission",
                    id: "claim-" + t.id,
                    Name: t.Name,
                    Date: today,
                    Area: t.id === "starter-Challenge-0" ? "Career" : "General",
                    Minutes: 0,
                    Attribute: "Execution",
                    Type: weekly ? "Weekly boss" : "Monthly",
                    Award: award,
                    Repeat: "Once",
                    challenge: t.id,
                  })
                }
              >
                Claim once
              </button>
            )}
          </div>
        );
      })}
      <details>
        <summary>Seven-day review</summary>
        <p>
          {recent.length} recorded completions · {delayed.length} postponements.{" "}
          {delayed.length >= 3
            ? "Suggested capacity reduced by 20% outside exams."
            : ""}
        </p>
        <b>Weekly focus</b>
        <p>
          {weak[0]?.Name || current(of)?.Deliverable || "Choose a milestone"}
        </p>
      </details>
    </article>
  );
}
function review(p: Props, r: Row) {
  let n = r.id.endsWith("-6") ? 30 : r.id.endsWith("-4") ? 7 : 1;
  const since = shift(p.today, 1 - n);
  const completed = p
    .of("Mission")
    .filter((t) => t.done >= since && t.done <= p.today);
  const focus = p
    .of("Session")
    .filter((t) => t.Date >= since && t.Date <= p.today)
    .reduce((a, b) => a + b.seconds, 0);
  const text =
    n +
    " day summary · " +
    completed.length +
    " logged completions · " +
    Math.floor(focus / 60) +
    " timed minutes · " +
    p.of("Delay").filter((t) => t.Date >= since && t.Date <= p.today).length +
    " postponements";
  p.edit("Journal", {
    Name: r.Name + " · " + p.today,
    Summary: text,
    Questions: r.Prompts,
    source: r.id,
  });
}
export function HomeStarter(p: Props) {
  const { of, go } = p,
    week = current(of),
    book =
      of("Books").find((t) => t.Status === "Reading") ||
      of("Books")
        .sort(order)
        .find((t) => t.Status === "Want to read");
  const ref = of("Reflection").find((x) => x.id.endsWith("-2")),
    score = evidence(p.all, p.today).score;
  return (
    <div className="grid starter">
      <MainList {...p} />
      <div>
        <Challenges {...p} />
        <article>
          <h2>Career roadmap</h2>
          {week && (
            <p>
              Week {week.Week} · {week.Name}
              <br />
              {week.Deliverable}
            </p>
          )}
          <button onClick={() => go("Career")}>View roadmap</button>
        </article>
        <article>
          <h2>
            Habits{" "}
            <small>
              {score == null
                ? "No essential commitments recorded"
                : Math.round(score) + "% · 30-day essentials"}
            </small>
          </h2>
          {habits(p).slice(0, 5)}
          <button onClick={() => go("Missions")}>All habits</button>
        </article>
        <article>
          <h2>Daily check-in</h2>
          {ref && (
            <button onClick={() => review(p, ref)}>Daily reflection</button>
          )}
          <button onClick={() => go("Books")}>
            Read · {book?.Name || "Library"}
          </button>
          <button onClick={() => go("Creator Studio")}>
            {of("Creator Studio").filter((x) => x.Stage === "Idea").length}{" "}
            content ideas
          </button>
          <button onClick={() => go("Rewards")}>Reward store</button>
          <button onClick={() => go("Settings")}>Personalization Center</button>
        </article>
      </div>
    </div>
  );
}
function Center(p: Props) {
  const { rows, all, s, of, edit, save, today, dayEdit } = p;
  const [group, G] = useState("Main");
  const log = of("SeedLog")[0];
  const defaults = library(today);
  const removed = defaults
    .filter((x) => x.kind === group)
    .map(
      (t) =>
        rows.find((x) => x.id === t.id) ||
        (!rows.some((x) => x.kind === group && x.Name === t.Name) ? t : null),
    )
    .filter(
      (t): t is Row => !!t && (t.deleted || !rows.some((x) => x.id === t.id)),
    );
  const protectedIds = new Set(
    all.flatMap((t) => [
      t.source,
      t.task,
      t.Book,
      t.Linked,
      t.Project,
      t.challenge,
      t.habit,
      t.purchase,
      t.main && (t.rev > 1 || !t.seed) ? t.main : null,
    ]),
  );
  const untouched = of(group).filter(
    (x) => x.seed === versionTag && x.rev === 1 && !protectedIds.has(x.id),
  );
  const disabled = of("Disabled").find((t) => t.Name === group);
  return (
    <article>
      <h2>Personalization Center</h2>
      <small>
        {log
          ? log.Name +
            " · " +
            log.Date +
            " · " +
            log.added +
            " added · " +
            log.preserved +
            " preserved"
          : "No starter batch installed"}
      </small>
      <p>
        Reported profile and experience · estimated minutes · suggested targets.
        Activity counts come from saved records.
      </p>
      <button onClick={dayEdit}>Mode & availability</button>
      <button onClick={() => edit("Settings", { ...s, id: "settings" })}>
        Profile & recommendations
      </button>
      <button onClick={() => G("Block")}>Schedules</button>
      <button onClick={() => G("Notice")}>Notification library</button>
      <button
        onClick={() =>
          save([
            {
              ...s,
              id: "settings",
              kind: "Settings",
              Recommendations: !s.Recommendations,
            },
          ])
        }
      >
        {s.Recommendations ? "Pause" : "Resume"} daily suggestions
      </button>
      <details>
        <summary>60-second setup · all optional</summary>
        <Setup {...p} />
      </details>
      <label>
        Default library
        <select value={group} onChange={(e) => G(e.target.value)}>
          {groups.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      {["Block", "Pool", "Books", "Creator Studio"].includes(group) && (
        <button
          onClick={() =>
            save([
              disabled
                ? { ...disabled, deleted: true }
                : { id: "disabled-" + group, kind: "Disabled", Name: group },
            ])
          }
        >
          {disabled ? "Enable" : "Pause"} automatic suggestions
        </button>
      )}
      <details>
        <summary>Preview missing defaults · {removed.length}</summary>
        {removed.map((t) => (
          <div className="row" key={t.id}>
            {t.Name}
            <button onClick={() => save([{ ...t, deleted: false }])}>
              Restore
            </button>
          </div>
        ))}
      </details>
      <button
        disabled={!untouched.length}
        onClick={() => {
          if (
            confirm(
              "Remove only " +
                untouched.length +
                " untouched " +
                group +
                " defaults?",
            )
          )
            save(untouched.map((t) => ({ ...t, deleted: true })));
        }}
      >
        Undo untouched {group} defaults ({untouched.length})
      </button>
      <button onClick={() => edit(group)}>Add template</button>
      {of(group)
        .sort(order)
        .map((t) => (
          <button
            className="row plain"
            key={t.id}
            onClick={() => edit(group, t)}
          >
            {t.Mode || t.Cycle || t.Period || t.Frequency || ""} {t.Name}{" "}
            {t.Minutes ? " · " + t.Minutes + " min" : ""}
          </button>
        ))}
    </article>
  );
}
function Setup({ s, save, p, today, dayEdit }: Props) {
  const [v, V] = useState<Record<string, any>>({});
  return (
    <>
      <button onClick={dayEdit}>
        {p.Mode} · {p.Available} minutes
      </button>
      {[
        "CGPA",
        "Prior credits",
        "Remaining credits",
        "FollowersBaseline",
        "ViewsBaseline",
        "UpcomingExam",
        "WorkoutPlan",
      ].map((k) => (
        <label key={k}>
          {k}
          <input
            type={
              k === "WorkoutPlan"
                ? "text"
                : k === "UpcomingExam"
                  ? "date"
                  : "number"
            }
            placeholder={String(s[k] || "Optional")}
            value={v[k] ?? ""}
            onChange={(e) => V({ ...v, [k]: e.target.value })}
          />
        </label>
      ))}
      <button
        onClick={async () => {
          let a = { ...s, id: "settings", kind: "Settings" };
          for (let k in v)
            if (v[k] !== "") {
              if (
                !["WorkoutPlan", "UpcomingExam"].includes(k) &&
                (+v[k] < 0 || (k === "CGPA" && +v[k] > s["Grade ceiling"]))
              )
                return alert("Check " + k);
              a[k] = typeof s[k] === "number" ? +v[k] : v[k];
            }
          if (await save([a])) alert("Saved for " + today);
        }}
      >
        Save answers
      </button>
    </>
  );
}
export function Panel(p: Props) {
  const { page, of, edit, save, start, today, all, get } = p;
  const { values } = evidence(all, today);
  const collection = (kind: string) => of(kind).sort(order);
  const roster = (kind: string) => (
    <details>
      <summary>
        {kind} library · {of(kind).length}
      </summary>
      {collection(kind).map((t) => (
        <button className="row plain" key={t.id} onClick={() => edit(kind, t)}>
          {t.Name} · {t.Status || t.Frequency || t.Cycle}
        </button>
      ))}
    </details>
  );
  if (page === "Settings") return <Center {...p} />;
  if (page === "Goals") return <MainList {...p} />;
  if (page === "Missions")
    return (
      <>
        <Challenges {...p} />
        <article>
          {roster("Challenge")}
          <details>
            <summary>Habits · no additional XP</summary>
            {habits(p)}
          </details>
          <details>
            <summary>First seven days · task pool</summary>
            {collection("Pool").map((t) => (
              <div className="row" key={t.id}>
                <button className="plain grow" onClick={() => edit("Pool", t)}>
                  Day {t.Day} · {t.Name} · {t.Minutes} min
                </button>
                {!get("quest-" + t.id + "-once") && (
                  <button
                    onClick={() =>
                      edit("Mission", {
                        id: "quest-" + t.id + "-once",
                        source: t.id,
                        Name: t.Name,
                        Area: t.Area,
                        Minutes: t.Minutes,
                        Laptop: t.Laptop,
                      })
                    }
                  >
                    Schedule
                  </button>
                )}
              </div>
            ))}
          </details>
        </article>
      </>
    );
  if (page === "Career")
    return (
      <article>
        <h2>Learning track · Week {current(of)?.Week || "—"}</h2>
        <p>{current(of)?.Deliverable}</p>
        <details>
          <summary>Roadmap · {of("Roadmap").length} weeks</summary>
          {collection("Roadmap")
            .sort((a, b) => a.Week - b.Week)
            .map((t) => (
              <div className="row" key={t.id}>
                <button className="plain grow" onClick={() => edit(t.kind, t)}>
                  Week {t.Week} · {t.Name}
                  <small>
                    {t.Deliverable} · {t.Status}
                  </small>
                </button>
                <button
                  onClick={() => edit(t.kind, { ...t, Status: "Proposed" })}
                >
                  Activate
                </button>
              </div>
            ))}
        </details>
        {roster("Skill")}
      </article>
    );
  if (page === "Journal")
    return (
      <article>
        <h2>Guided reviews</h2>
        {collection("Reflection").map((t) => (
          <button key={t.id} onClick={() => review(p, t)}>
            {t.Name}
          </button>
        ))}
      </article>
    );
  if (page === "English")
    return (
      <article>
        <details>
          <summary>Speaking challenges · {of("Speaking").length}</summary>
          {collection("Speaking").map((t) => (
            <div key={t.id}>
              <p>{t.Name}</p>
              <button onClick={() => start(undefined, t.Preparation / 60)}>
                Prepare {t.Preparation}s
              </button>
              <button onClick={() => start(undefined, t.Minutes)}>
                Speak {t.Minutes} min
              </button>
              <button
                onClick={() =>
                  edit("English", {
                    Name: t.Name,
                    Minutes: t.Minutes,
                    source: t.id,
                  })
                }
              >
                Log & assess
              </button>
            </div>
          ))}
        </details>
      </article>
    );
  if (page === "Fitness")
    return (
      <article>
        {roster("Training")}
        <p>
          {p.s.WorkoutPlan ||
            "Choose training days separately. Keep recovery time free."}
        </p>
      </article>
    );
  if (page === "Profile")
    return (
      <article>
        <h2>Titles</h2>
        {collection("Badge").map((t) => {
          let earned = values[Number(t.id.split("-").pop())] >= t.Threshold;
          return (
            <div className={"row " + (earned ? "earned" : "")} key={t.id}>
              <svg width="32" height="34" viewBox="0 0 32 34">
                <path
                  d="M16 1L30 8V23L16 33L2 23V8Z M8 22L16 9L24 22"
                  fill="none"
                  stroke="currentColor"
                />
              </svg>
              <div>
                {t.Name} · {earned ? "Unlocked" : "Locked"}
                <small>{t.Condition}</small>
              </div>
            </div>
          );
        })}
      </article>
    );
  if (page === "Planner")
    return (
      <article>
        <h2>{p.p.Mode} template</h2>
        <p>
          {collection("Block")
            .filter((t) => t.Mode === p.p.Mode)
            .map((t) => t.Name + " " + t.Minutes + "m")
            .join(" · ")}
        </p>
        {p.active
          .filter((t) => t.auto)
          .map((t) => (
            <button
              key={t.id}
              className="row plain"
              onClick={() => edit("Mission", t)}
            >
              {t.Name} · {t.Minutes} min
            </button>
          ))}
      </article>
    );
  return null;
}
