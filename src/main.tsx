import {noticeName} from "./defaults";
import { Panel, HomeStarter } from "./Personal";
import { quests } from "./rolling";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  ListChecks,
  CalendarDays,
  Target,
  ChartNoAxesCombined,
  User,
  Gift,
  Settings,
  Briefcase,
  GraduationCap,
  Dumbbell,
  Clapperboard,
  Mic,
  BookOpen,
  Layers,
  Notebook,
  Compass,
  Inbox,
  Plus,
  Zap,
  Play,
  Check,
  PanelLeft,
  Menu,
  X,
  Clock3,
  ArrowRight,
  Timer,
  Bell,
  ChevronRight,
  Undo2,
  Trash2,
  History,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import { plan, level, attrs, ranks, grade, award, type Row } from "./engine";
import { schemas, settings, date, shift, uid, context, stages } from "./model";
import { read, write } from "./db";
import { calendar, protect, restore } from "./transfer";
const phone = (window as any).EvolveAndroid;
const channel = new BroadcastChannel("evolve-updates");
const initial = await read().catch((e) => {
  document.getElementById("root")!.textContent =
    "Local data unavailable. Check browser storage access and reload.";
  throw e;
});
const nav: Record<string, any> = {
  Home: House,
  Missions: ListChecks,
  Planner: CalendarDays,
  Goals: Target,
  Analytics: ChartNoAxesCombined,
  Profile: User,
  Rewards: Gift,
  Career: Briefcase,
  Academics: GraduationCap,
  Fitness: Dumbbell,
  "Creator Studio": Clapperboard,
  English: Mic,
  Books: BookOpen,
  Vault: Layers,
  Journal: Notebook,
  "Bucket List": Compass,
  Inbox,
  Timeline: History,
  Settings,
};
const sum = (a: Row[], k: string) => a.reduce((s, t) => s + (+t[k] || 0), 0);
const clock = (n: number) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(n % 60).padStart(2, "0");
const download = (s: string, name: string) => {
  if ((window as any).EvolveAndroid)
    return (window as any).EvolveAndroid.exportFile(name, s);
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([s]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
const bar = (x: number) => (
  <progress value={Math.min(1, Math.max(0, x || 0))} max="1" />
);
let busy = false;
function App() {
  const [rows, set] = useState(initial),
    [password, secret] = useState(""),
    [page, P] = useState(decodeURI(location.hash.slice(1)) || "Home"),
    [modal, M] = useState(""),
    [draft, D] = useState<any>({}),
    [now, N] = useState(Date.now()),
    [free, F] = useState(15),
    [small, S] = useState(false),
    [menu, U] = useState(false),
    [query, Q] = useState(""),
    [tab, T] = useState(""),
    [selected, B] = useState(""),
    [period, H] = useState(7),
    [msg, A] = useState("");
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        M("");
        U(false);
      }
    };
    window.addEventListener("keydown", escape);
    let i = setInterval(
      () => N(Date.now()),
      rows.some((x) => x.kind === "Timer" && !x.deleted) ? 1000 : 15000,
    );
    N(Date.now());
    return () => {
      clearInterval(i);
      window.removeEventListener("keydown", escape);
    };
  }, [rows]);
  useEffect(() => {
    if (msg) {
      let i = setTimeout(() => A(""), 3500);
      return () => clearTimeout(i);
    }
  }, [msg]);
  useEffect(() => {
    channel.onmessage = () => {
      if (!modal && !busy) location.reload();
      else A("Data changed in another tab. Reload before saving.");
    };
    return () => {
      channel.onmessage = null;
    };
  }, [modal]);
  useEffect(() => {
    const back = () => go("Home");
    const show = (e: any) => go(e.detail);
    window.addEventListener("evolveOpen", show);
    window.addEventListener("androidBack", back);
    return () => {
      window.removeEventListener("androidBack", back);
      window.removeEventListener("evolveOpen", show);
    };
  }, []);
  const all = rows
      .filter((t) => !t.deleted)
      .sort((a, b) => b.updated - a.updated),
    of = (k: string) => all.filter((r) => r.kind === k),
    get = (id: string) => all.find((r) => r.id === id);
  const s: any = { ...settings, ...get("settings") },
    today = date(s.Timezone, now),
    day = selected || today,
    hour = new Date(now).toLocaleTimeString("en-GB", {
      timeZone: s.Timezone,
      hour: "2-digit",
      minute: "2-digit",
    }),
    name = s.Name.split(" ")[0];
  const routine = (d: string) => {
    let Mode = [0, 6].includes(new Date(d).getUTCDay()) ? "Weekend" : "College";
    return {
      ...context,
      ...get("preferences")?.prefs,
      Mode,
      Available: s[Mode],
      ...get("day" + d),
    };
  };
  const p = routine(today),
    schema = schemas(today, {}),
    tasks = of("Mission"),
    events = of("Event"),
    goals = of("Goal"),
    sessions = of("Session"),
    timer = get("timer"),
    done = tasks.filter((t) => t.done === today),
    active = tasks.filter((t) => !t.done && t.Date <= today),
    coins = sum(events, "Coins"),
    xp = sum(events, "XP"),
    lv = level(
      xp,
      tasks.some((t) => t.done && t.Award === "Portfolio"),
    );
  const last = events.find(
    (e) => e.XP > 0 && !events.some((x) => x.reversal === e.id),
  );
  const gap = last
    ? Math.floor((Date.parse(today) - Date.parse(last.Date)) / 86400000)
    : 0;
  const excluded = of("Day").filter(
    (t) =>
      last &&
      t.Date > last.Date &&
      t.Date <= today &&
      (t.Exempt || t.Mode === "Examination"),
  ).length;
  const performanceRank =
    last &&
    !s.Break &&
    s["Inactive days"] > 0 &&
    gap - excluded >= s["Inactive days"]
      ? Math.max(0, lv.r - 1)
      : lv.r;
  const elapsed = timer
    ? Math.min(
        timer.duration,
        timer.used +
          (timer.start
            ? Math.max(0, Math.floor((now - timer.start) / 1000))
            : 0),
      )
    : 0;
  const used = (d: string) =>
    sum(
      sessions.filter((t) => t.Date === d),
      "seconds",
    ) / 60;
  const available = (d: string) => {
    let a = routine(d);
    return Math.max(
      0,
      Math.floor(
        a.Available -
          s.Buffer -
          a.Protected -
          used(d) -
          sum(
            tasks.filter(
              (t) =>
                t.done === d &&
                !sessions.some((e) => e.task === t.id && e.Date === d),
            ),
            "Minutes",
          ),
      ),
    );
  };
  const horizon = (d: string) => {
    const seen = new Set(rows.map((x) => x.id));
    let result: Row[] = [];
    for (let x = today; x <= d && x <= shift(today, 6); x = shift(x, 1)) {
      result = quests(all, x, { ...s, ...routine(x) }, available(x), seen);
      result.forEach((t) => seen.add(t.id));
    }
    return result;
  };
  const suggested = quests(
    all,
    today,
    { ...s, ...p },
    available(today),
    new Set(rows.map((x) => x.id)),
  );
  tasks.push(...suggested);
  active.push(...suggested);
  const ranked = plan(tasks, today, available(today), { ...s, ...p }).sort(
      (a, b) => Number(!!a.task.auto) - Number(!!b.task.auto),
    ),
    next = ranked[0];
  const go = (k: string) => {
    secret("");
    P(k);
    T("");
    Q("");
    M("");
    U(false);
    B("");
    window.scrollTo(0, 0);
  };
  async function save(changes: any[], replace = false) {
    if (busy) return false;
    if (!replace) {
      changes = changes.map((t) => (t.auto ? { ...t, auto: false } : t));
      if (
        changes.some(
          (t) =>
            t.kind === "Mission" &&
            t.done &&
            get(t.id)?.done &&
            get(t.id)?.event !== t.event,
        )
      )
        return false;
    }
    busy = true;
    try {
      let a = replace
        ? changes
        : changes.map((t) => ({
            ...t,
            rev: (get(t.id)?.rev || 0) + 1,
            updated: Date.now(),
          }));
      await write(a, replace);
      channel.postMessage(true);
      set(
        replace
          ? a
          : [...rows.filter((t) => !a.some((x) => x.id === t.id)), ...a],
      );
      return true;
    } catch (e) {
      alert(String(e));
      return false;
    } finally {
      busy = false;
    }
  }
  function edit(kind: string, t: any = {}) {
    let a: any = {};
    for (let [k, v] of Object.entries(schema[kind]))
      a[k] = Array.isArray(v) ? v[0] : v;
    D({ ...a, id: uid(), kind, ...t });
    M("edit");
  }
  const prefs = (a: any) => ({
    id: "preferences",
    kind: "Preferences",
    prefs: Object.fromEntries(
      ["Laptop", "Internet", "Quiet", "Headphones", "Location"].map((k) => [
        k,
        a[k],
      ]),
    ),
  });
  const dayEdit = (d = today) =>
    edit("Day", { ...routine(d), id: "day" + d, Date: d });
  const session = () =>
    timer
      ? [
          { ...timer, deleted: true },
          ...(elapsed
            ? [
                {
                  kind: "Session",
                  id: uid(),
                  task: timer.task,
                  Name: timer.Name,
                  seconds: elapsed,
                  Date: today,
                },
              ]
            : []),
        ]
      : [];
  async function start(t?: Row, n = 25) {
    if (timer) {
      M("Focus");
      return;
    }
    if (t?.Requires && !get(t.Requires)?.done)
      return alert("Finish the prerequisite first.");
    if (n <= 0) return;
    if (
      await save([
        ...(t?.auto ? [t] : []),
        {
          id: "timer",
          kind: "Timer",
          Name: t?.Name || "Focus",
          task: t?.id,
          duration: Math.round(Math.min(t?.Minutes ?? n, n) * 60),
          used: 0,
          start: Date.now(),
        },
      ])
    )
      M("Focus");
  }
  const preview = (t: Row) => award(t, events, s, today);
  async function complete(t: Row) {
    if (t.done) {
      let e = get(t.event),
        child = tasks.find((x) => x.origin === t.event);
      if (!e || child?.done) return alert("Undo the latest occurrence first.");
      await save([
        { ...t, done: "", event: "" },
        {
          ...e,
          id: uid(),
          Date: today,
          XP: -e.XP,
          Coins: -e.Coins,
          reversal: e.id,
        },
        ...(child ? [{ ...child, deleted: true }] : []),
      ]);
      return;
    }
    if (t.challenge && get(t.id)?.done) return;
    if (
      t.challenge &&
      (!get(t.challenge)?.Evidence?.trim() ||
        !confirm("Confirm the challenge outcome. Only claim it once."))
    )
      return alert("Add challenge evidence in Missions first.");
    if (t.Requires && !get(t.Requires)?.done)
      return alert("Finish the prerequisite first.");
    let XP = preview(t),
      id = uid(),
      extra: any[] = [];
    if (t.Repeat !== "Once")
      extra.push({
        ...t,
        id: uid(),
        origin: id,
        Date: shift(
          today,
          t.Repeat === "Daily" ? 1 : t.Repeat === "Weekly" ? 7 : 30,
        ),
        Deadline: "",
        skips: 0,
      });
    if (
      await save([
        { ...t, event: id, done: today },
        {
          kind: "Event",
          id,
          Name: t.Name,
          task: t.id,
          Date: today,
          Attribute: t.Attribute,
          XP,
          Coins: Math.floor(XP / 5),
        },
        ...extra,
        ...(timer?.task === t.id ? session() : []),
      ])
    ) {
      M("");
      A(
        (!xp
          ? "First ascent · "
          : level(xp + XP).r > lv.r && s["Rank animation"]
            ? "Rank up! · "
            : "Mission complete · ") +
          "+" +
          XP +
          " XP",
      );
    }
  }
  const schedule = (d: string) => {
    const pool = tasks
      .filter((t) => !t.auto)
      .filter(
        (t) => t.done || (t.Date >= today && t.Date <= d) || t.Date < today,
      );
    const changes: Row[] = [];
    const pending = pool.filter((t) => !t.done && t.Date <= d && !t.Start);
    for (let i = 0; i < 7; i++) {
      const date = shift(d, i),
        ctx = routine(date);
      let room =
        available(date) -
        sum(
          tasks.filter(
            (t) => !t.done && t.Date === date && !pending.includes(t),
          ),
          "Minutes",
        );
      const options = plan(
        [
          ...tasks.filter((t) => t.done),
          ...pending.filter((t) => !changes.some((c) => c.id === t.id)),
        ],
        date,
        room,
        { ...s, ...ctx },
      );
      for (let { task } of options)
        if (task.Minutes <= room) {
          changes.push({ ...task, Date: date });
          room -= task.Minutes;
        }
    }
    const moved = changes.filter((t) => get(t.id)?.Date !== t.Date);
    if (!moved.length)
      return alert(
        "No moves available. Check time, equipment and dependencies.",
      );
    if (
      confirm(
        "Apply these moves? Fixed start times stay in place.\n" +
          moved
            .map(
              (t) =>
                t.Name +
                " → " +
                t.Date +
                (t.Deadline && t.Date > t.Deadline ? " (after deadline)" : ""),
            )
            .join("\n"),
      )
    )
      save(moved);
  };
  const upcoming = all
    .filter((t) => t.Deadline && !t.done)
    .sort((a, b) => a.Deadline.localeCompare(b.Deadline));
  const days = (n: number) =>
    Array.from({ length: n }, (_, i) => shift(today, i - n + 1));
  const recent = (a: Row[], n = period) =>
    a.filter((t) => t.Date >= shift(today, 1 - n) && t.Date <= today);
  const posts = of("Creator Studio").filter(
    (t) => stages.indexOf(t.Stage) >= 6,
  );
  function progress(g: Row) {
    let a = tasks.filter((t) => t.Goal === g.id),
      count = a.filter((t) => t.done).length;
    switch (g.Measure) {
      case "Missions":
        return a.length ? count / a.length : 0;
      case "CGPA":
        return s.CGPA / g.Target;
      case "Instagram":
        return Math.max(
          (posts[0]?.Followers || +s.FollowersBaseline || 0) / g.Target,
          (sum(posts, "Views") + (+s.ViewsBaseline || 0)) / g["OR target"],
        );
      case "OR":
        return Math.max(g.Current / g.Target, g.Alternative / g["OR target"]);
      case "Recurring":
        return count / g.Target;
      default:
        return g.Current / g.Target;
    }
  }
  const kind =
    tab ||
    ({ Goals: "Goal", Missions: "Mission", Rewards: "Reward" } as any)[page] ||
    page;
  const field = (k: string, v: any) => {
    const links: any = {
      Requires: "Mission",
      Goal: "Goal",
      Parent: "Goal",
      Book: "Books",
      Project: "Project",
      Linked: "Vault",
    };
    const change = (x: any) =>
      D({
        ...draft,
        [k]: x,
        ...(k === "Mode"
          ? { Available: s[x] }
          : k === "Type" && x === "Weekly boss"
            ? { Award: "Boss" }
            : k === "Type" && x === "Monthly"
              ? { Award: "Monthly" }
              : {}),
      });
    const type =
      typeof v === "number" ||
      ["Points", "FollowersBaseline", "ViewsBaseline"].includes(k)
        ? "number"
        : [
              "Date",
              "Deadline",
              "Review",
              "Exam",
              "UpcomingExam",
              "Birthday",
            ].includes(k)
          ? "date"
          : [
                "Start",
                "Morning",
                "Evening",
                "ReflectionTime",
                "Quiet from",
                "Quiet until",
                "Free reminder",
              ].includes(k)
            ? "time"
            : "text";
    const props = {
      value: draft[k] ?? "",
      onChange: (e: any) =>
        change(
          type === "number" && e.target.value !== ""
            ? Number(e.target.value)
            : e.target.value,
        ),
    };
    return (
      <label
        key={k}
        className={
          typeof v === "boolean"
            ? "toggle"
            : [
                  "Name",
                  "Notes",
                  "Script",
                  "Philosophy",
                  "Objective",
                  "Prompts",
                  "Requirements",
                  "Subtasks",
                  "Dashboard",
                ].includes(k)
              ? "wide"
              : ""
        }
      >
        {k}
        {typeof v === "boolean" ? (
          <input
            type="checkbox"
            checked={!!draft[k]}
            onChange={(e) => change(e.target.checked)}
          />
        ) : links[k] ? (
          <select {...props}>
            <option value="">None</option>
            {of(links[k])
              .filter((t) => t.id !== draft.id)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.Name}
                </option>
              ))}
          </select>
        ) : Array.isArray(v) ? (
          <select {...props}>
            {v.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        ) : k === "Image" ? (
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              let f = e.target.files?.[0];
              if (f) {
                let r = new FileReader();
                r.onload = () => change(r.result);
                r.readAsDataURL(f);
              }
            }}
          />
        ) : [
            "Notes",
            "Script",
            "Reflection",
            "Subtasks",
            "Philosophy",
            "Requirements",
            "Objective",
            "Prompts",
            "Lessons",
            "Reasoning",
          ].includes(k) ? (
          <textarea {...props} />
        ) : (
          <input
            {...props}
            type={type}
            required={
              typeof v === "number" ||
              ["Name", "Timezone"].includes(k) ||
              (k === "Date" && draft.kind !== "Creator Studio")
            }
            min={
              [
                "Minutes",
                "Price",
                "Target",
                "OR target",
                "Credits",
                "Sets",
                "Reps",
                "Importance",
                "Interval",
              ].includes(k)
                ? 1
                : 0
            }
            max={
              k === "Importance"
                ? 5
                : k === "Points"
                  ? s["Grade ceiling"]
                  : undefined
            }
            step={
              [
                "Points",
                "CGPA",
                "Credits",
                "Load kg",
                "Bodyweight used kg",
                "Target CGPA",
                "Current",
                "Target",
              ].includes(k)
                ? "any"
                : 1
            }
          />
        )}
      </label>
    );
  };
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (draft.Timezone)
      try {
        date(draft.Timezone);
      } catch {
        return alert("Invalid time zone");
      }
    if (
      draft.kind === "Settings" &&
      (!draft["Grade ceiling"] || draft.CGPA > draft["Grade ceiling"])
    )
      return alert("Check grade ceiling");
    if (
      draft.kind === "Roadmap" &&
      ["Passed", "Skipped"].includes(draft.Status) &&
      !draft.Assessment?.trim()
    )
      return alert("Record assessment evidence before passing or skipping.");
    if (
      draft.kind === "Skill" &&
      ["Comfortable", "Interview-ready"].includes(draft.Status) &&
      !draft.Assessment?.trim()
    )
      return alert("Record an assessment first.");
    if (draft.Name !== undefined && !draft.Name.trim()) return;
    for (let key of ["Parent", "Requires"]) {
      let id = draft[key];
      while (id) {
        if (id === draft.id) return alert("Circular link");
        id = get(id)?.[key];
      }
    }
    if (draft.kind === "Mission" && draft.Start) {
      const minutes = (x: string) => +x.slice(0, 2) * 60 + +x.slice(3);
      let m = minutes(draft.Start);
      if (
        tasks.some(
          (t) =>
            t.id !== draft.id &&
            t.Date === draft.Date &&
            t.Start &&
            m < minutes(t.Start) + t.Minutes &&
            minutes(t.Start) < m + draft.Minutes,
        ) &&
        !confirm("Overlapping tasks. Keep both?")
      )
        return;
    }
    if (
      await save([
        draft,
        ...(draft.kind === "Challenge" && draft.Active
          ? of("Challenge")
              .filter(
                (x) => x.Cycle === draft.Cycle && x.id !== draft.id && x.Active,
              )
              .map((x) => ({ ...x, Active: false }))
          : []),
        ...(draft.kind === "Roadmap" && draft.Status === "Proposed"
          ? of("Roadmap")
              .filter((x) => x.id !== draft.id && x.Status === "Proposed")
              .map((x) => ({ ...x, Status: "Future" }))
          : []),
        ...(draft.kind === "Day" ? [prefs(draft)] : []),
        ...(draft.kind === "Reading" && get(draft.Book)
          ? [{ ...get(draft.Book), Page: draft.Page }]
          : []),
      ])
    )
      M("");
  }
  function mission(t: Row, n = t.Minutes) {
    return (
      <div
        className="row"
        key={t.id}
        draggable
        onDragStart={(e) => e.dataTransfer.setData("text", t.id)}
      >
        <button
          className="check"
          aria-label={t.done ? "Undo" : "Complete"}
          onClick={() => complete(t)}
        >
          {t.done ? <Undo2 /> : <Check />}
        </button>
        <button className="plain grow" onClick={() => edit("Mission", t)}>
          <strong style={{ textDecoration: t.done ? "line-through" : "" }}>
            {t.Name}
          </strong>
          <small>
            {t.Area} · {t.Start} {t.Minutes} min ·{" "}
            {t.done ? "Completed " + t.done : "+" + preview(t) + " XP"}{" "}
            {t.Deadline && " · Due " + t.Deadline}
          </small>
        </button>
        {!t.done && (
          <>
            <button
              title="Postpone"
              onClick={() => {
                let reason = prompt("What got in the way?");
                if (reason !== null)
                  save([
                    { ...t, Date: shift(today, 1), skips: (t.skips || 0) + 1 },
                    {
                      kind: "Delay",
                      Name: reason || "Unspecified",
                      task: t.id,
                      id: uid(),
                      Date: today,
                    },
                  ]);
              }}
            >
              <Clock3 />
            </button>
            <button
              aria-label="Start"
              onClick={() => start(t, Math.min(t.Minutes, n))}
            >
              <Play />
            </button>
          </>
        )}
      </div>
    );
  }
  const week = days(7),
    activity = (d: string) => tasks.filter((t) => t.done === d).length,
    recorded = week.filter(
      (d) =>
        activity(d) || used(d) || tasks.some((t) => !t.auto && t.Date === d),
    );
  const widgets: Record<string, React.ReactNode> = {
    Missions: (
      <>
        <h2>
          Today's missions{" "}
          <button onClick={() => edit("Mission")}>
            <Plus /> Add
          </button>
        </h2>
        {[...new Set([...ranked.map((x) => x.task), ...active, ...done])]
          .slice(0, 3)
          .map((t) => mission(t))}
        {!active.length && !done.length && (
          <p>No missions yet. Pick a goal and give it one small action.</p>
        )}
        <button className="plain" onClick={() => go("Missions")}>
          All missions <ArrowRight />
        </button>
      </>
    ),
    Week: (
      <>
        <h2>
          Weekly rhythm <small>Last 7 days</small>
        </h2>
        <div className="week">
          {week.map((d) => (
            <div key={d}>
              <small>{new Date(d).toUTCString().slice(0, 2)}</small>
              <i className={activity(d) ? "lit" : d === today ? "today" : ""}>
                {activity(d) ? <Check /> : d.slice(-2)}
              </i>
            </div>
          ))}
        </div>
        <p>
          {recorded.length
            ? week.filter(activity).length +
              " / " +
              recorded.length +
              " recorded days with a completion"
            : "No recorded days yet"}
        </p>
      </>
    ),
    Goals: (
      <>
        <h2>
          Goal progress{" "}
          <button onClick={() => go("Goals")}>
            <ChevronRight />
          </button>
        </h2>
        {goals.slice(0, 3).map((g) => (
          <div key={g.id}>
            {g.Name} · {Math.round(progress(g) * 100)}%{bar(progress(g))}
          </div>
        ))}
      </>
    ),
    Deadlines: (
      <>
        <h2>Upcoming deadlines</h2>
        {upcoming.slice(0, 4).map((t) => (
          <button
            key={t.id}
            className="plain row"
            onClick={() => edit(t.kind, t)}
          >
            {t.Name} · {t.Deadline}
          </button>
        ))}
        {!upcoming.length && <small>No deadlines scheduled</small>}
      </>
    ),
    Achievements: (
      <>
        <h2>Achievements</h2>
        {events.some((t) => t.XP > 0)
          ? "First ascent · First mission completed"
          : "Complete your first mission to unlock a title."}
        {events.some((t) => t.XP >= 150) && (
          <p>Peak performer · 150 XP in one mission</p>
        )}
      </>
    ),
  };
  const gradeRows = of("Academics"),
    cg = grade(gradeRows),
    prior = s["Prior credits"],
    rem = s["Remaining credits"],
    target = s["Target CGPA"],
    need = (target * (prior + rem) - prior * s.CGPA) / rem;
  const weekly = recent(of("Delay"), 7);
  const forecast = (g: Row) => {
    let linked = tasks.filter((t) => t.Goal === g.id),
      open = linked.filter((t) => !t.done).length,
      recentCount = linked.filter(
        (t) => t.done && week.includes(t.done),
      ).length;
    return g.Measure === "Missions" && open && recentCount
      ? "Rough estimate · " +
          Math.ceil((open * 7) / recentCount) +
          " days if the last 7 days repeat and scope stays fixed."
      : "";
  };
  const report = (
    <>
      <h2>Accountability review</h2>
      <p>
        {sum(active, "Minutes") > available(today)
          ? "Your backlog exceeds today’s capacity by " +
            (sum(active, "Minutes") - available(today)) +
            " min. Move a lower priority task to another day."
          : next
            ? "Start with " + next.Name + "."
            : "Check your availability and add one manageable action."}
      </p>
      {weekly.length > 0 && (
        <p>
          {weekly.length} postponements this week ·{" "}
          {weekly.map((t) => t.Name).join(", ")}. Try a five-minute first step.
        </p>
      )}
    </>
  );
  const notify = async (body: string, data: string) => {
    if ("serviceWorker" in navigator && Notification.permission === "granted") {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg?.active)
        await reg.showNotification("EVOLVE", { body, data, icon: "/192.png" });
    }
  };
  const rowCard = (t: Row) => {
    const fitness = of("Fitness")
        .filter((x) => x.Name === t.Name)
        .sort((a, b) => b.Date.localeCompare(a.Date)),
      load = (x: Row) => x["Load kg"] + x["Bodyweight used kg"],
      rm = (x: Row) => load(x) * (x.Reps === 1 ? 1 : 1 + x.Reps / 30);
    return (
      <article key={t.id}>
        <h2>
          <button className="plain grow" onClick={() => edit(t.kind, t)}>
            {t.Name}
          </button>
          <button onClick={() => edit(t.kind, t)}>Edit</button>
        </h2>
        {t.Image && <img width="100%" src={t.Image} />}
        <small>
          {Object.keys(schema[t.kind])
            .filter((k) => !["Image", "Name"].includes(k) && !!t[k])
            .map((k) => k + " · " + (get(t[k])?.Name || t[k]))
            .join("   /   ")}
        </small>
        {kind === "Goal" && (
          <>
            {bar(progress(t))}
            <p>
              {(progress(t) * 100).toFixed(1)}% ·{" "}
              {tasks.filter((x) => x.Goal === t.id).length} linked missions
            </p>
            <small>{forecast(t)}</small>
          </>
        )}
        {kind === "Books" && !!t.Pages && bar(t.Page / t.Pages)}
        {kind === "Academics" && (
          <p>
            {t.Classes
              ? Math.round((100 * t.Attended) / t.Classes) + "% attendance"
              : "Attendance unrecorded"}{" "}
            {t.Exam &&
              " · Exam in " +
                (Date.parse(t.Exam) - Date.parse(today)) / 86400000 +
                " days"}
          </p>
        )}
        {kind === "Fitness" && (
          <>
            <p>
              {load(t) * t.Reps * t.Sets} kg volume · Estimated max{" "}
              {rm(t).toFixed(1)} kg · Best estimate{" "}
              {Math.max(...fitness.map(rm)).toFixed(1)} kg
            </p>
            <div className="plot">
              {fitness
                .slice()
                .reverse()
                .map((x) => (
                  <i
                    key={x.id}
                    title={x.Date}
                    style={{
                      height:
                        (100 * rm(x)) / Math.max(1, ...fitness.map(rm)) + "%",
                    }}
                  />
                ))}
            </div>
            <button
              onClick={() => edit(kind, { ...t, id: uid(), Date: today })}
            >
              Copy workout
            </button>{" "}
            <button onClick={() => start(undefined, 1.5)}>90s rest</button>
          </>
        )}
        {kind === "Creator Studio" && (
          <p>
            {t.Views
              ? (
                  ((t.Likes + t.Shares + t.Comments + t.Saves) / t.Views) *
                  100
                ).toFixed(2) + "% engagement"
              : "No views logged"}{" "}
            <button
              onClick={() =>
                save([
                  { ...t, Stage: stages[(stages.indexOf(t.Stage) + 1) % 8] },
                ])
              }
            >
              Next stage
            </button>
          </p>
        )}
        {["Career", "English"].includes(kind) && (
          <p>
            <button
              onClick={() => {
                let Interval = t.Interval * 2;
                save([{ ...t, Interval, Review: shift(today, Interval) }]);
              }}
            >
              Recalled
            </button>{" "}
            <button
              onClick={() =>
                save([{ ...t, Interval: 1, Review: shift(today, 1) }])
              }
            >
              Review tomorrow
            </button>
          </p>
        )}
        {kind === "Reward" ? (
          <button
            onClick={async () => {
              if (
                coins < t.Price ||
                (s["Daily coin limit"] &&
                  -sum(
                    events.filter((e) => e.purchase && e.Date === today),
                    "Coins",
                  ) +
                    t.Price >
                    s["Daily coin limit"])
              )
                return alert("Insufficient balance or daily limit");
              if (confirm("Spend " + t.Price + " coins?"))
                await save([
                  {
                    kind: "Event",
                    Name: t.Name,
                    id: uid(),
                    purchase: t.id,
                    Coins: -t.Price,
                    XP: 0,
                    Date: today,
                  },
                ]);
            }}
          >
            Redeem · {t.Price}
          </button>
        ) : (
          <button
            onClick={() =>
              edit("Mission", {
                Name: t.Action || t.Name,
                Goal: kind === "Goal" ? t.id : "",
                source: t.id,
                Area: schema.Mission.Area.includes(kind) ? kind : "General",
                Deadline: t.Deadline || t.Review || "",
              })
            }
          >
            <Plus /> Mission
          </button>
        )}
        {kind === "Inbox" &&
          ["Vault", "Creator Studio", "Books", "Goal"].map((k) => (
            <button
              key={k}
              onClick={() => edit(k, { Name: t.Name, Notes: t.Notes })}
            >
              {k}
            </button>
          ))}
      </article>
    );
  };
  const list = of(kind)
    .filter((t) =>
      JSON.stringify(t).toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      kind === "Career"
        ? a.Week - b.Week
        : kind === "Fitness"
          ? b.Date.localeCompare(a.Date)
          : Number(!!b.Favourite) - Number(!!a.Favourite),
    );
  const history = (
    <>
      {events.map((e) => (
        <div className="row" key={e.id}>
          {e.Date} · {e.Name} · {e.XP} XP · {e.Coins} coins
        </div>
      ))}
    </>
  );
  const notices = of("Notice").sort((a, b) =>
    a.id.localeCompare(b.id, undefined, { numeric: true }),
  );
  const pick = (period: string, fallback: string) => {
    let a = notices.filter((t) => t.Period === period);
    return a.length
      ? a[new Date(today).getUTCDate() % a.length].Name.replaceAll(
          noticeName,
          name,
        )
      : fallback;
  };
  const alerts = [
    ...(events.some((t) => t.Date === today && t.XP >= 150) &&
    get("starter-Notice-10")
      ? [[get("starter-Notice-10")!.Name, "Profile"]]
      : []),
    ...(hour >= s.ReflectionTime
      ? [
          [
            notices.find((t) => t.id === "starter-Notice-9")?.Name ||
              "Plan tomorrow",
            "Journal",
          ],
        ]
      : hour >= s.Evening
        ? [[pick("Evening", "Review today"), "Journal"]]
        : []),
    ...(active.some((t) => t.skips === 2)
      ? [
          [
            get("starter-Notice-5")?.Name || "Try a short recovery task",
            "Missions",
          ],
        ]
      : []),
    ...upcoming
      .filter((t) => t.Deadline <= shift(today, 1))
      .map((t) => [t.Name + " due " + t.Deadline, "Missions"]),
    ...active
      .filter((t) => t.Start && hour >= t.Start)
      .map((t) => [t.Name, "Missions"]),
    ...(s["Free reminder"] && hour >= s["Free reminder"]
      ? [
          [
            get("starter-Notice-4")?.Name ||
              "Free period · choose a short mission",
            "Home",
          ],
        ]
      : []),
    ...(hour >= s.Morning && hour < s.Evening
      ? [
          [
            pick("Morning", name + ", choose one achievable task.") +
              (next ? " " + next.Name : ""),
            "Home",
          ],
        ]
      : []),
    ...(new Date(today).getDay() === 0
      ? [["Review your week", "Analytics"]]
      : []),
    ...(today.endsWith("01") ? [["Choose a monthly challenge", "Goals"]] : []),
  ];
  useEffect(() => {
    if (
      !s["Enable alerts"] ||
      (phone
        ? !phone.allowed()
        : !("Notification" in window) ||
          Notification.permission !== "granted") ||
      (s["Quiet from"] > s["Quiet until"]
        ? hour >= s["Quiet from"] || hour < s["Quiet until"]
        : hour >= s["Quiet from"] && hour < s["Quiet until"]) ||
      busy
    )
      return;
    let logs = of("Alert").filter((t) => t.Date === today),
      a = alerts.find(([x]) => !logs.some((t) => t.Name === x));
    if (
      a &&
      logs.length < s["Alerts per day"] &&
      !logs.some((t) => now - t.updated < 600000)
    )
      save([{ id: uid(), kind: "Alert", Date: today, Name: a[0] }]).then(
        async (ok) => {
          if (ok && phone) return phone.remind(a[0], a[1]);
          if (ok && "serviceWorker" in navigator)
            (await navigator.serviceWorker.ready).showNotification("EVOLVE", {
              body: a[0],
              data: a[1],
              icon: "/192.png",
            });
        },
      );
  }, [hour, page, s["Enable alerts"]]);
  const personal = {
    rows,
    all,
    today,
    s,
    go,
    edit,
    save,
    dayEdit,
    mission,
    start,
    complete,
    p,
    of,
    get,
    active,
    available,
    ranked,
    page,
  };
  const ledger = recent(sessions),
    screen = recent(of("Analytics"));
  const navBtn = (k: string, label = k) => {
    let Icon = nav[k];
    return (
      <button
        key={k}
        title={k}
        className={page === k ? "chosen" : ""}
        onClick={() => go(k)}
      >
        <Icon />
        <span>{label}</span>
      </button>
    );
  };
  const availableNow = available(today);
  const custom = () => {
    let n = Number(prompt("Minutes", "25"));
    if (n > 0 && isFinite(n)) start(undefined, n);
  };
  const add = (k: string) =>
    edit(k, k === "Mission" && selected ? { Date: day } : {});
  const score = attrs.map((a) =>
    sum(
      events.filter((e) => e.Attribute === a),
      "XP",
    ),
  );
  const polygon = (v: number[]) =>
    v
      .map((x, i) =>
        [
          110 + Math.sin((i * Math.PI) / 5) * x,
          110 - Math.cos((i * Math.PI) / 5) * x,
        ].join(","),
      )
      .join(" ");
  return (
    <div
      className={"app " + (small ? "mini " : "") + (menu ? "opened" : "")}
      style={
        {
          "--accent": [
            "#d4e2f2",
            "#65e5b7",
            "#5be1ff",
            "#87afff",
            "#c2a2ff",
            "#ff788d",
            "#ffda80",
            "#f2faff",
          ][lv.r],
        } as React.CSSProperties
      }
    >
      <aside>
        <div className="brand">
          <img src="/logo.svg" />
          <b>EVOLVE</b>
          <button
            className="plain"
            title="Toggle menu"
            onClick={() => (innerWidth < 900 ? U(false) : S(!small))}
          >
            <PanelLeft />
          </button>
        </div>
        {Object.keys(nav).map((k, i) => (
          <React.Fragment key={k}>
            {[0, 7, 14].includes(i) && (
              <h4>
                {i === 0 ? "Overview" : i === 7 ? "Development" : "Personal"}
              </h4>
            )}
            {navBtn(k)}
          </React.Fragment>
        ))}
      </aside>
      <main>
        <header>
          <button className="mobile" onClick={() => U(!menu)}>
            <Menu />
          </button>
          <b>{page === "Home" ? "Dashboard" : page}</b>
          <span className="grow" />
          <button onClick={() => M("Free Period")}>
            <Zap />
            Free Period
          </button>
          <button
            title="Focus timer"
            onClick={() => (timer ? M("Focus") : custom())}
          >
            <Timer />
            {timer && clock(timer.duration - elapsed)}
          </button>
          <button title="Reminders" onClick={() => M("Reminders")}>
            <Bell />
          </button>
          <button className="avatar" onClick={() => go("Profile")}>
            {s.Name.split(" ")
              .map((x: string) => x[0])
              .slice(0, 2)}
          </button>
        </header>
        <div className="wrap">
          {page === "Home" ? (
            <>
              <div className="between">
                <div>
                  <small>
                    {new Date(today).toLocaleDateString("en-US", {
                      timeZone: "UTC",
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </small>
                  <h1>
                    Good{" "}
                    {hour < "12"
                      ? "morning"
                      : hour < "17"
                        ? "afternoon"
                        : "evening"}
                    , {name}.
                  </h1>
                </div>
                <button onClick={() => dayEdit()}>
                  <CalendarDays />
                  {p.Mode} Mode
                </button>
              </div>
              <section className="hero">
                <div>
                  <h4>
                    <Zap /> Next mission
                  </h4>
                  <h1>{next?.Name || "Choose your next move"}</h1>
                  <p>
                    {next
                      ? next.why
                      : "Set one clear objective for the time you have."}
                  </p>
                  <button
                    className="primary"
                    onClick={() =>
                      timer
                        ? M("Focus")
                        : next
                          ? start(next.task, availableNow)
                          : edit("Mission")
                    }
                  >
                    {next || timer ? <Play /> : <Plus />}
                    {timer
                      ? "Return to focus"
                      : next
                        ? "Start next task"
                        : "Add mission"}
                  </button>{" "}
                  <button onClick={() => go("Planner")}>View planner</button>
                </div>
              </section>
              <section className="stats">
                <button onClick={() => go("Profile")}>
                  <em>{ranks[lv.r]}</em>
                  <div>
                    Level {lv.l}
                    <small>
                      {lv.x} / {lv.max} XP
                    </small>
                    {bar(lv.x / lv.max)}
                  </div>
                </button>
                <button onClick={() => dayEdit()}>
                  <Clock3 />
                  <div>
                    {availableNow} min<small>Available</small>
                  </div>
                </button>
                <button onClick={() => go("Missions")}>
                  <ListChecks />
                  <div>
                    {done.length} / {active.length + done.length}
                    <small>Missions done</small>
                  </div>
                </button>
                <button onClick={() => go("Analytics")}>
                  <Timer />
                  <div>
                    {Math.floor(used(today))} min<small>Focused today</small>
                  </div>
                </button>
              </section>
              <div className="grid">
                {s.Dashboard.split(",").map(
                  (x: string) =>
                    widgets[x.trim()] && (
                      <article key={x}>{widgets[x.trim()]}</article>
                    ),
                )}
                <article>{report}</article>
              </div>
              <HomeStarter {...personal} />
            </>
          ) : (
            <>
              <div className="between">
                <h1>{page}</h1>
                {schema[kind] && kind !== "Settings" && (
                  <button className="primary" onClick={() => add(kind)}>
                    <Plus /> Add {kind}
                  </button>
                )}
              </div>
              {(
                {
                  Career: ["Career", "Project", "Application"],
                  Books: ["Books", "Reading"],
                  Journal: ["Journal", "Decision"],
                  "Bucket List": ["Bucket List", "Vision"],
                } as any
              )[page]?.map((k: string) => (
                <button
                  className={k === kind ? "chosen" : ""}
                  key={k}
                  onClick={() => {
                    T(k);
                    Q("");
                  }}
                >
                  {k}
                </button>
              ))}
              <Panel {...personal} />
              {page === "Planner" && (
                <>
                  <input
                    aria-label="Schedule date"
                    type="date"
                    value={day}
                    onChange={(e) => B(e.target.value)}
                  />
                  <button onClick={() => schedule(day)} disabled={day < today}>
                    Balance flexible missions over 7 days
                  </button>
                  <div className="calendar">
                    {Array.from({ length: 7 }, (_, i) => shift(day, i)).map(
                      (d) => (
                        <article
                          key={d}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            let t = tasks.find(
                              (t) => t.id === e.dataTransfer.getData("text"),
                            );
                            if (t?.kind === "Mission")
                              save([{ ...t, Date: d }]);
                          }}
                        >
                          <h2>
                            {d} · {routine(d).Mode}
                            <button onClick={() => dayEdit(d)}>
                              {available(d)} min capacity
                            </button>
                            <button
                              onClick={() => edit("Mission", { Date: d })}
                            >
                              <Plus />
                            </button>
                          </h2>
                          {tasks
                            .filter((t) => t.Date === d)
                            .sort((a, b) => a.Start.localeCompare(b.Start))
                            .map((t) => mission(t))}
                          {d > today && d <= shift(today, 6) && (
                            <details>
                              <summary>
                                Suggested if earlier plans are completed
                              </summary>
                              {horizon(d).map((t) => (
                                <button
                                  className="row plain"
                                  key={t.id}
                                  onClick={() => edit("Mission", t)}
                                >
                                  {t.Name} · {t.Minutes} min
                                </button>
                              ))}
                            </details>
                          )}
                        </article>
                      ),
                    )}
                  </div>
                </>
              )}
              {page === "Missions" && (
                <>
                  <article>
                    {report}
                    <button
                      onClick={() =>
                        edit("Mission", {
                          Type: "Weekly boss",
                          Award: "Boss",
                          Goal: goals[0]?.id || "",
                          Name: goals.length
                            ? "Deliver one milestone • " + goals[0].Name
                            : "",
                          Deadline: shift(today, 7),
                        })
                      }
                    >
                      Create weekly boss
                    </button>
                  </article>
                  {[false, true].map((b) => (
                    <article key={String(b)}>
                      <h2>{b ? "Completed" : "Open missions"}</h2>
                      {tasks
                        .filter((x) => !!x.done === b)
                        .map((x) => mission(x))}
                    </article>
                  ))}
                </>
              )}
              {page === "Profile" && (
                <>
                  <section className="hero">
                    <div>
                      <h4>
                        Lifetime {ranks[lv.r]} · Performance{" "}
                        {ranks[performanceRank]} · Level {lv.l}
                      </h4>
                      <h1>{s.Name}</h1>
                      {s.Title} · {xp} lifetime XP<p>{s.Philosophy}</p>
                      {bar(lv.x / lv.max)}
                      {active.find((t) => t.Type === "Main")?.Name}
                    </div>
                  </section>
                  <div className="grid">
                    <article>
                      <h2>Character attributes</h2>
                      <svg viewBox="0 0 220 220" width="100%">
                        {[20, 40, 60, 80, 100].map((x) => (
                          <polygon
                            key={x}
                            points={polygon(attrs.map(() => x))}
                            stroke="#363e4b"
                            fill="none"
                          />
                        ))}
                        <polygon
                          points={polygon(
                            score.map(
                              (x) => (100 * x) / Math.max(100, ...score),
                            ),
                          )}
                          stroke="var(--accent)"
                          fill="#92bdff50"
                        />
                        {attrs.map((a, i) => (
                          <text
                            key={a}
                            x={107 + Math.sin((i * Math.PI) / 5) * 105}
                            y={113 - Math.cos((i * Math.PI) / 5) * 105}
                            fill="white"
                            fontSize={8}
                          >
                            {i + 1}
                          </text>
                        ))}
                      </svg>
                      {widgets.Achievements}
                    </article>
                    <article>
                      {attrs.map((a, i) => {
                        let z = level(score[i]);
                        return (
                          <details key={a}>
                            <summary>
                              {i + 1}. {a} · Lv {z.l} · {score[i]} XP
                              {bar(z.x / z.max)}
                            </summary>
                            {events
                              .filter((e) => e.Attribute === a)
                              .map((e) => (
                                <small key={e.id}>
                                  {e.Date} · {e.Name} {e.XP} XP
                                </small>
                              ))}
                          </details>
                        );
                      })}
                      {attrs.map((a, i) => null)}
                    </article>
                  </div>
                </>
              )}
              {page === "Rewards" && (
                <article>
                  <h2>{coins} coins</h2>Earn one coin per 5 XP on a mission.
                  Rest and recreation are always yours.
                  <details>
                    <summary>Transactions</summary>
                    {history}
                  </details>
                </article>
              )}
              {page === "Academics" && (
                <article>
                  <h2>Credit simulator</h2>
                  <p>
                    Entered subjects · {cg.value?.toFixed(2) ?? "No grades"}{" "}
                    across {cg.credits} credits
                  </p>
                  {Array.from(new Set(gradeRows.map((x) => x.Semester))).map(
                    (k) => (
                      <p key={k}>
                        Semester {k || "—"} · SGPA{" "}
                        {grade(
                          gradeRows.filter((x) => x.Semester === k),
                        ).value?.toFixed(2) ?? "Pending"}
                      </p>
                    ),
                  )}
                  <p>
                    Recorded CGPA {s.CGPA} → {target}.{" "}
                    {prior && rem
                      ? "Required average " +
                        need.toFixed(3) +
                        (need > s["Grade ceiling"]
                          ? " exceeds the grade ceiling. Target unreachable. Best achievable CGPA " +
                            (
                              (prior * s.CGPA + rem * s["Grade ceiling"]) /
                              (prior + rem)
                            ).toFixed(2) +
                            ""
                          : " across remaining credits.")
                      : "Enter prior and remaining credits in settings."}
                  </p>
                  <button
                    onClick={() => edit("Settings", { ...s, id: "settings" })}
                  >
                    Change assumptions
                  </button>{" "}
                  <button
                    onClick={() =>
                      edit("Day", {
                        ...routine(today),
                        Mode: "Examination",
                        Available: s.Examination,
                        id: "day" + today,
                        Date: today,
                      })
                    }
                  >
                    Exam survival today
                  </button>
                </article>
              )}
              {page === "Career" && (
                <p>
                  24 weeks · Analytics, BI and operations → Data science.{" "}
                  {
                    of("Career").filter(
                      (x) => x.Status === "Interview-ready" && x.Evidence,
                    ).length
                  }{" "}
                  milestones marked interview-ready with evidence.
                </p>
              )}
              {page === "English" && (
                <article>
                  Today’s prompt ·{" "}
                  {
                    [
                      "Explain a project to a recruiter",
                      "Tell a story about a setback",
                      "Defend a product decision",
                      "Explain a graph in plain English",
                      "Describe your internship",
                      "Pitch a new idea",
                      "Summarize this week",
                    ][new Date(today).getDay()]
                  }{" "}
                  <button onClick={() => start(undefined, 5)}>
                    Speak for 5 min
                  </button>
                </article>
              )}
              {page === "Timeline" && history}
              {page === "Analytics" && (
                <>
                  {[1, 7, 30, 365].map((n) => (
                    <button
                      key={n}
                      className={n === period ? "chosen" : ""}
                      onClick={() => H(n)}
                    >
                      {n} days
                    </button>
                  ))}
                  <div className="grid">
                    <article>
                      {report}
                      <p>
                        {sum(recent(tasks), "Minutes")} min scheduled ·{" "}
                        {
                          tasks.filter(
                            (t) => t.done && days(period).includes(t.done),
                          ).length
                        }{" "}
                        completed · {Math.floor(sum(ledger, "seconds") / 60)}{" "}
                        min timed
                      </p>
                      {screen.length
                        ? sum(screen, "Minutes") + " min screen time"
                        : "Screen time unrecorded"}
                      {Array.from(
                        new Set(
                          ledger.map((t) => get(t.task)?.Area || "Other"),
                        ),
                      ).map((k) => {
                        let n = sum(
                          ledger.filter(
                            (t) => (get(t.task)?.Area || "Other") === k,
                          ),
                          "seconds",
                        );
                        return (
                          <p key={k}>
                            {k} · {Math.round(n / 60)} min
                            {bar(n / sum(ledger, "seconds"))}
                          </p>
                        );
                      })}
                    </article>
                    <article>
                      <h2>Last 98 days</h2>
                      <div className="heat">
                        {days(98).map((d) => (
                          <i
                            key={d}
                            title={d + " · " + activity(d) + " completions"}
                            style={{
                              opacity: activity(d)
                                ? Math.min(1, 0.35 + activity(d) * 0.15)
                                : 0.08,
                            }}
                          />
                        ))}
                      </div>
                      {widgets.Week}
                    </article>
                  </div>
                  <details>
                    <summary>Focus sessions</summary>
                    {ledger.map((x) => (
                      <p key={x.id}>
                        {x.Date} · {x.Name} · {clock(x.seconds)}
                      </p>
                    ))}
                  </details>
                </>
              )}
              {page === "Settings" && (
                <>
                  <article>
                    <h2>Local profile</h2>
                    <p>
                      {s.Name} · {s.Timezone} · Stored on this device only
                    </p>
                    <button
                      onClick={() => edit("Settings", { ...s, id: "settings" })}
                    >
                      Edit preferences
                    </button>{" "}
                    <button onClick={() => dayEdit()}>Today’s routine</button>{" "}
                    <button onClick={() => M("Reminders")}>
                      Notifications
                    </button>
                    <p>
                      Dashboard accepts Missions, Week, Goals, Deadlines,
                      Achievements in any order. Remove a name to hide it.
                    </p>
                  </article>
                  <article>
                    <h2>Data & privacy</h2>
                    <p>
                      JSON backups include private entries in plain text. For a
                      protected copy enter a passphrase and use encrypted
                      backup. Enter the same passphrase before restoring. Lost
                      passphrases cannot be recovered.
                    </p>
                    <label>
                      Backup passphrase
                      <input
                        type="password"
                        autoComplete="off"
                        value={password}
                        onChange={(e) => secret(e.target.value)}
                      />
                    </label>
                    <button
                      disabled={password.length < 12}
                      onClick={async () => {
                        download(
                          await protect(
                            JSON.stringify({ version: 1, rows }),
                            password,
                          ),
                          "evolve-" + today + ".enc",
                        );
                        secret("");
                      }}
                    >
                      Encrypted backup (12+ characters)
                    </button>
                    <button
                      onClick={() => download(calendar(tasks), "evolve.ics")}
                    >
                      Calendar · open missions (.ics)
                    </button>
                    <button
                      onClick={() =>
                        download(
                          JSON.stringify({ version: 1, rows }),
                          "evolve-" + today + ".json.backup",
                        )
                      }
                    >
                      JSON backup
                    </button>{" "}
                    <button
                      onClick={() =>
                        download(
                          [
                            "Name,Date,Minutes,Completed",
                            ...tasks.map((t) =>
                              [t.Name, t.Date, t.Minutes, t.done]
                                .map(
                                  (x) =>
                                    '"' +
                                    String(x || "")
                                      .replace(/^[=+@-]/, "'$&")
                                      .replaceAll('"', '""') +
                                    '"',
                                )
                                .join(","),
                            ),
                          ].join("\r\n"),
                          "missions.csv",
                        )
                      }
                    >
                      CSV
                    </button>
                    <label>
                      Restore backup
                      <input
                        type="file"
                        onChange={async (e) => {
                          try {
                            let b = await restore(
                              await e.target.files![0].text(),
                              password,
                            );
                            secret("");
                            if (
                              b.version !== 1 ||
                              !Array.isArray(b.rows) ||
                              new Set(b.rows.map((x: any) => x.id)).size !==
                                b.rows.length ||
                              b.rows.some(
                                (x: any) =>
                                  typeof x.id !== "string" ||
                                  !x.id ||
                                  !Object.hasOwn(
                                    {
                                      ...schema,
                                      Event: 1,
                                      Session: 1,
                                      Timer: 1,
                                      Preferences: 1,
                                      Alert: 1,
                                      Delay: 1,
                                    },
                                    x.kind,
                                  ) ||
                                  !Number.isFinite(x.updated) ||
                                  !Number.isFinite(x.rev) ||
                                  (x.kind === "Event" &&
                                    (!Number.isFinite(x.XP) ||
                                      !Number.isFinite(x.Coins) ||
                                      Math.abs(x.XP) > 1e6)) ||
                                  (x.kind === "Settings" &&
                                    Object.entries(settings).some(
                                      ([k, v]) =>
                                        k in x && typeof x[k] !== typeof v,
                                    )) ||
                                  (x.kind === "Preferences" &&
                                    (!x.prefs ||
                                      typeof x.prefs !== "object")) ||
                                  Object.values(x).some(
                                    (v) =>
                                      typeof v === "object" &&
                                      x.kind !== "Preferences",
                                  ) ||
                                  (x.kind === "Mission" &&
                                    !(x.Minutes > 0) &&
                                    !(x.challenge && x.Minutes === 0)),
                              )
                            )
                              throw Error();
                            date(
                              b.rows.find((x: any) => x.id === "settings")
                                ?.Timezone || settings.Timezone,
                            );
                            if (confirm("Replace all local records?"))
                              if (await save(b.rows, true)) location.reload();
                          } catch {
                            alert("Invalid backup");
                          }
                        }}
                      />
                    </label>
                    <button
                      onClick={async () => {
                        if (
                          prompt("Type ERASE to delete all local records") ===
                            "ERASE" &&
                          (await save([], true))
                        )
                          location.reload();
                      }}
                    >
                      Erase records
                    </button>
                  </article>
                </>
              )}
              {schema[kind] && !["Mission", "Settings"].includes(kind) && (
                <>
                  <input
                    type="search"
                    placeholder={"Search " + kind}
                    value={query}
                    onChange={(e) => Q(e.target.value)}
                  />
                  {kind === "Creator Studio" ? (
                    <div className="board">
                      {stages.map((x) => (
                        <div key={x}>
                          <h2>{x}</h2>
                          {list.filter((t) => t.Stage === x).map(rowCard)}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid">{list.map(rowCard)}</div>
                  )}
                  {!list.length && <p>No matching entries.</p>}
                </>
              )}
            </>
          )}
        </div>
      </main>
      <nav>
        {navBtn("Home")}
        {navBtn("Missions")}
        <button
          className="primary"
          aria-label="Quick add"
          onClick={() => M("Quick add")}
        >
          <Plus />
        </button>
        {navBtn("Analytics", "Progress")}
        {navBtn("Profile")}
      </nav>
      <button
        className="fab primary"
        title="Quick add"
        onClick={() => M("Quick add")}
      >
        <Plus />
      </button>
      {modal && (
        <div
          className="shade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) M("");
          }}
        >
          <article role="dialog" aria-modal="true">
            <h2>
              {modal === "edit"
                ? draft.kind + (draft.kind === "Day" ? " • " + draft.Date : "")
                : modal}
              <button aria-label="Close" onClick={() => M("")}>
                <X />
              </button>
            </h2>
            {modal === "edit" && (
              <form onSubmit={submit}>
                <div className="fields">
                  {Object.entries(schema[draft.kind]).map(([k, v]) =>
                    field(k, v),
                  )}
                </div>
                {draft.kind === "Mission" && (
                  <p>
                    Preview · {preview(draft)} XP. Repeat rewards taper within
                    the day.
                  </p>
                )}
                {draft.kind === "Day" && (
                  <p>
                    Available is productive time only. Protected minutes and the{" "}
                    {s.Buffer} min buffer are deducted. Leave meals, sleep and
                    travel free.
                  </p>
                )}
                <footer>
                  <button className="primary">Save</button>
                  {(get(draft.id) || draft.auto) &&
                    !["Day", "Settings"].includes(draft.kind) &&
                    !draft.done && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (
                            all.some((t) =>
                              [
                                t.Requires,
                                t.Goal,
                                t.Parent,
                                t.Book,
                                t.Project,
                                t.Linked,
                                timer?.task,
                              ].includes(draft.id),
                            )
                          )
                            return alert("Unlink this record first");
                          if (
                            confirm("Delete entry?") &&
                            (await save([{ ...draft, deleted: true }]))
                          )
                            M("");
                        }}
                      >
                        <Trash2 /> Delete
                      </button>
                    )}
                </footer>
              </form>
            )}
            {modal === "Quick add" &&
              [
                "Mission",
                "Inbox",
                "Goal",
                "Vault",
                "Fitness",
                "Journal",
                "Creator Studio",
              ].map((k) => (
                <button key={k} onClick={() => edit(k)}>
                  {k}
                </button>
              ))}
            {modal === "Reminders" && (
              <>
                <p>
                  While EVOLVE is open. Enable alerts in preferences and grant
                  browser permission.
                </p>
                <button
                  onClick={async () =>
                    alert(
                      phone
                        ? (phone.permit(),
                          "Check EVOLVE notification permission on your phone.")
                        : "Notification" in window
                          ? await Notification.requestPermission()
                          : "Unsupported",
                    )
                  }
                >
                  {phone ? "Android permission" : "Browser permission"}
                </button>{" "}
                <button
                  onClick={() => {
                    if (phone)
                      return phone.allowed()
                        ? phone.remind(
                            "Your next mission is one tap away.",
                            "Missions",
                          )
                        : alert("Grant notification permission first");
                    if (
                      !("Notification" in window) ||
                      Notification.permission !== "granted"
                    )
                      return alert("Grant notification permission first");
                    notify("Your next mission is one tap away.", "Missions");
                  }}
                >
                  Test reminder
                </button>{" "}
                <button
                  onClick={() => edit("Settings", { ...s, id: "settings" })}
                >
                  Preferences
                </button>
                {alerts.map(([x, k]) => (
                  <button className="row" key={x} onClick={() => go(k)}>
                    {x}
                  </button>
                ))}
              </>
            )}
            {modal === "Free Period" && (
              <>
                <p>How many minutes do you have?</p>
                {[5, 10, 15, 20, 30, 45, 60].map((n) => (
                  <button
                    key={n}
                    className={free === n ? "chosen" : ""}
                    onClick={() => F(n)}
                  >
                    {n}
                  </button>
                ))}
                <input
                  aria-label="Custom minutes"
                  type="number"
                  min="1"
                  value={free}
                  onChange={(e) => F(+e.target.value)}
                />
                {["Laptop", "Internet", "Quiet", "Headphones"].map((k) => (
                  <label className="toggle" key={k}>
                    {k === "Laptop"
                      ? "Laptop available (off = mobile only)"
                      : k}
                    <input
                      type="checkbox"
                      checked={p[k]}
                      onChange={() => {
                        let a = { ...p, [k]: !p[k] };
                        save([
                          prefs(a),
                          { ...a, Date: today, id: "day" + today, kind: "Day" },
                        ]);
                      }}
                    />
                  </label>
                ))}
                <h2>Best fits</h2>
                {plan(tasks, today, free, { ...s, ...p })
                  .slice(0, 3)
                  .map((x) => (
                    <div key={x.id}>
                      {mission(x.task, free)}
                      <small>{x.why}</small>
                    </div>
                  ))}
                <button
                  onClick={() =>
                    edit("Mission", { Minutes: Math.max(1, free) })
                  }
                >
                  <Plus /> Add a short mission
                </button>
              </>
            )}
            {modal === "Focus" && timer && (
              <div className="center">
                <h2>{timer.Name}</h2>
                <h1>{clock(timer.duration - elapsed)}</h1>
                {bar(elapsed / timer.duration)}
                {elapsed < timer.duration && (
                  <button
                    onClick={() =>
                      save([
                        {
                          ...timer,
                          used: elapsed,
                          start: timer.start ? 0 : Date.now(),
                        },
                      ])
                    }
                  >
                    {timer.start ? "Pause" : "Resume"}
                  </button>
                )}{" "}
                <button
                  onClick={async () => {
                    if (await save(session())) M("");
                  }}
                >
                  End session
                </button>{" "}
                {get(timer.task) && (
                  <button
                    className="primary"
                    onClick={() => complete(get(timer.task)!)}
                  >
                    Complete mission
                  </button>
                )}
                <p>
                  End a split session to log time. Complete only when the whole
                  mission is done.
                </p>
                <button
                  onClick={() =>
                    document.fullscreenElement
                      ? document.exitFullscreen()
                      : document.documentElement.requestFullscreen?.()
                  }
                >
                  Fullscreen
                </button>
              </div>
            )}
          </article>
        </div>
      )}
      {msg && <div role="status">{msg}</div>}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (
  !(window as any).EvolveAndroid &&
  location.port !== "5173" &&
  "serviceWorker" in navigator
)
  navigator.serviceWorker.register("/sw.js");
