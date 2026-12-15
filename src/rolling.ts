import { shift, schemas } from "./model";
import type { Row } from "./engine";
export function quests(
  all: Row[],
  today: string,
  p: any,
  capacity: number,
  ids: Set<string>,
) {
  const of = (k: string) => all.filter((r) => r.kind === k),
    tasks = of("Mission"),
    out: Row[] = [];
  if (!p.Recommendations || p.Break || p.Exempt) return out;
  const current = of("Roadmap")
    .filter((t) => !["Skipped", "Passed"].includes(t.Status))
    .sort(
      (a, b) =>
        Number(b.Status === "Proposed") - Number(a.Status === "Proposed") ||
        a.Week - b.Week,
    )[0];
  const since = of("SeedLog")[0]?.Date || today;
  const day = Math.min(
    7,
    1 + Math.max(0, (Date.parse(today) - Date.parse(since)) / 86400000),
  );
  const open = tasks.filter((t) => !t.done && t.Date <= today);
  let room = capacity - open.reduce((s, t) => s + t.Minutes, 0);
  const setbacks = of("Delay").filter(
    (t) => t.Date >= shift(today, -6) && t.Date <= today,
  );
  if (setbacks.length >= 3 && p.Mode !== "Examination")
    room = Math.floor(room * 0.8);
  const areas: Record<string, number> = {
    Career: 1,
    English: 5,
    Academics: 2,
    Books: 7,
    "Creator Studio": 4,
    General: 6,
  };
  const blocked = new Set(of("Disabled").map((x) => x.Name));
  const base = Object.fromEntries(
    Object.entries(schemas(today, {}).Mission).map(([k, v]) => [
      k,
      Array.isArray(v) ? v[0] : v,
    ]),
  );
  const recent = tasks.filter((t) => t.done && t.done >= shift(today, -6));
  function offer(
    src: Row,
    area: string,
    Name: string,
    Minutes: number,
    Importance: number,
    suffix = today,
  ) {
    const id = "quest-" + src.id + "-" + suffix;
    if (
      ids.has(id) ||
      blocked.has(src.kind) ||
      blocked.has(area) ||
      !Name ||
      Minutes <= 0 ||
      Minutes > room ||
      out.some((x) => x.Name === Name) ||
      tasks.some((t) => t.Name === Name && (!t.done || t.done === today)) ||
      (src.Laptop && !p.Laptop)
    )
      return false;
    out.push({
      ...base,
      id,
      Name,
      kind: "Mission",
      Date: today,
      Area: area,
      Attribute:
        area === "English"
          ? "Charisma"
          : area === "Creator Studio"
            ? "Creativity"
            : area === "General"
              ? "Discipline"
              : "Intelligence",
      Minutes,
      Importance,
      source: src.id,
      main: "starter-Main-" + areas[area],
      auto: true,
      Laptop: !!src.Laptop,
    });
    room -= Minutes;
    return true;
  }
  const exam = of("Academics").filter((t) =>
    [t.Exam, t.Deadline].some((d) => d && d >= today && d <= shift(today, 6)),
  );
  if (
    p.UpcomingExam &&
    p.UpcomingExam >= today &&
    p.UpcomingExam <= shift(today, 6)
  )
    exam.push({
      Name: "Upcoming exam",
      id: "exam",
      Exam: p.UpcomingExam,
      kind: "Academics",
    });
  const reserved: Record<string, number> = {};
  function reserve(t: Row) {
    reserved[t.Area] = (reserved[t.Area] || 0) + t.Minutes;
  }
  tasks.filter((t) => t.Date === today || t.done === today).forEach(reserve);
  for (const t of [
    ...exam,
    ...all.filter(
      (t) =>
        ["Career", "Skill", "English", "Academics"].includes(t.kind) &&
        t.Review &&
        t.Review <= today,
    ),
  ].slice(0, 2)) {
    const area = ["Career", "Skill"].includes(t.kind) ? "Career" : t.kind;
    if (
      room >= 5 &&
      offer(
        t,
        area,
        "Review · " + t.Name,
        Math.min(15, room),
        5,
        t.Review || t.Exam || t.Deadline,
      )
    )
      reserve(out.at(-1)!);
  }
  const pool = of("Pool")
    .filter((t) => t.Day <= day && !ids.has("quest-" + t.id + "-once"))
    .sort((a, b) => a.Day - b.Day || a.id.localeCompare(b.id));
  for (const block of of("Block")
    .filter((t) => t.Mode === p.Mode)
    .sort((a, b) => a.id.localeCompare(b.id))) {
    const area = block.Area;
    let budget = Math.min(
      room,
      Math.max(0, block.Minutes - (reserved[area] || 0)),
    );
    reserved[area] = Math.max(0, (reserved[area] || 0) - block.Minutes);
    if (budget < 1) continue;
    const initial = budget;
    if (
      ["College", "Holiday", "Weekend"].includes(p.Mode) &&
      (!current || current.Week === 1)
    ) {
      for (const t of pool.filter(
        (t) => t.Area === area && t.Minutes <= initial,
      )) {
        if (
          t.Minutes <= budget &&
          offer(t, area, t.Name, t.Minutes, t.Importance, "once")
        )
          budget -= t.Minutes;
      }
    }
    if (budget !== initial || budget < 5) continue;
    let label = block.Name;
    if (
      area === "Career" &&
      current &&
      ["College", "Weekend", "Holiday"].includes(p.Mode)
    ) {
      const weak = of("Skill").find(
        (t) =>
          t.Status === "Needs revision" &&
          !recent.some((r) => r.Name.includes(t.Name)),
      );
      label = weak
        ? "Review " + weak.Name
        : block.Name + " · " + current.Deliverable;
    }
    if (area === "Academics" && exam.length) label += " · " + exam[0].Name;
    if (area === "English") {
      const t = of("Speaking")
        .sort((a, b) => a.Minutes - b.Minutes)
        .find((t) => !recent.some((r) => r.Name === t.Name));
      if (t) label = t.Name;
    }
    if (area === "Books") {
      const t =
        of("Books").find((x) => x.Status === "Reading") ||
        of("Books").find((x) => x.Status === "Want to read");
      if (t) label += " · " + t.Name;
    }
    if (
      area === "Career" &&
      recent.some((t) => t.Name === label) &&
      p.Mode !== "Placement"
    ) {
      const priority = of("Milestone").find(
        (t) =>
          t.Track === "OPERATION PLACEMENT" &&
          t.Current < t.Target &&
          !recent.some((r) => r.Name === t.Name),
      );
      if (priority) label = priority.Name;
      else continue;
    }
    offer(
      block,
      area,
      label,
      budget,
      p.Mode === "Examination" || area === "Career" ? 4 : 3,
    );
  }
  return out;
}
export function evidence(all: Row[], today: string) {
  const of = (k: string) => all.filter((t) => t.kind === k),
    done = of("Mission").filter((t) => t.done),
    sessions = of("Session").filter((x) => x.task && x.seconds >= 60);
  const sql = done.reduce((n, t) => n + (+t["SQL solved"] || 0), 0);
  const dates = Array.from(
    new Set(done.filter((t) => t.Date === t.done).map((t) => t.done as string)),
  ).sort();
  const comeback = dates.some(
    (d, i) =>
      i > 0 &&
      shift(d, -3) > dates[i - 1] &&
      dates[i + 1] === shift(d, 1) &&
      dates[i + 2] === shift(d, 2),
  );
  const essential = of("Mission").filter(
    (t) => t.Importance >= 4 && t.Date >= shift(today, -29) && t.Date <= today,
  );
  const score = essential.length
    ? (100 * essential.filter((t) => t.done && t.done <= t.Date).length) /
      essential.length
    : null;
  const values = [
    done.length,
    done.filter(
      (x) => x.Area === "Career" && ["Weekly boss", "Monthly"].includes(x.Type),
    ).length,
    sql,
    sql,
    new Set(
      of("Fitness")
        .filter((x) => x.Planned)
        .map((x) => x.Date),
    ).size,
    sessions.length,
    of("Creator Studio").filter(
      (t) => t.Original && ["Published", "Analyzed"].includes(t.Stage),
    ).length,
    of("English").filter((x) => x.Type === "Speaking").length,
    of("Books").filter((t) => t.Status === "Completed").length,
    of("Project").filter((x) => x.Status === "Shipped" && x.Evidence).length +
      of("Milestone").filter((x) => x.Current >= x.Target && x.Evidence).length,
    comeback ? 3 : 0,
    Number(
      of("Project").some(
        (x) => x.Release && x.Evidence && x.Status === "Shipped",
      ),
    ),
    of("Application").some((x) => x.Readiness)
      ? of("English").filter((x) => x.Type === "Mock interview").length
      : 0,
    new Set(essential.map((t) => t.Date)).size === 30 ? score || 0 : 0,
    of("Milestone").filter(
      (x) => x.main === "starter-Main-0" && x.Current >= x.Target && x.Evidence,
    ).length,
  ];
  return { values, score, sessions, done };
}
