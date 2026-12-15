export type Row = { id: string; kind: string; Name: string; [k: string]: any };
export const modes: Record<string, number> = {
  College: 60,
  Holiday: 180,
  Weekend: 240,
  Examination: 60,
  Placement: 60,
  Content: 180,
  Custom: 60,
};
export const attrs =
  "Intelligence,Strength,Charisma,Discipline,Creativity,Execution,Endurance,Career Readiness,Focus,Adaptability".split(
    ",",
  );
export const awards: Record<string, number> = {
  Minutes: 1,
  Workout: 40,
  English: 20,
  Script: 25,
  Published: 50,
  Book: 100,
  Milestone: 150,
  Portfolio: 500,
  Boss: 150,
  Monthly: 500,
};
export const weights = {
  Urgency: 25,
  Importance: 20,
  Relevance: 20,
  Fit: 15,
  Backlog: 10,
  Context: 10,
};
export const ranks = ["E", "D", "C", "B", "A", "S", "SS", "SSS"];
export function level(x: number, master = false) {
  let l = 1;
  while (l < 100 && x >= Math.round(100 * l ** 1.25)) {
    x -= Math.round(100 * l ** 1.25);
    l++;
  }
  return {
    l,
    x,
    max: Math.round(100 * l ** 1.25),
    r:
      [1, 10, 20, 35, 50, 70, 85, 100].filter(
        (n) => l >= n && (n !== 100 || master),
      ).length - 1,
  };
}
export function plan(tasks: Row[], day: string, time: number, p: any) {
  return tasks
    .filter(
      (t) =>
        !t.done &&
        (!t.Date || t.Date <= day) &&
        (!t.Requires || tasks.some((a) => a.id === t.Requires && a.done)) &&
        (!t.Location || t.Location === p.Location) &&
        ["Laptop", "Internet", "Quiet", "Headphones"].every(
          (k) => !t[k] || p[k],
        ) &&
        time > 0 &&
        (t.Minutes <= time || t.Split) &&
        (p.Mode !== "Examination" ||
          t.Area === "Academics" ||
          t.Importance >= 4),
    )
    .map((t) => {
      let due = t.Deadline
        ? (Date.parse(t.Deadline) - Date.parse(day)) / 86400000
        : Infinity;
      let special =
        p.Mode === "Placement"
          ? "Career"
          : p.Mode === "Content"
            ? "Creator Studio"
            : p.Mode === "Examination"
              ? "Academics"
              : "";
      let scores = [
        Math.max(0, 1 - Math.max(0, due) / 7),
        t.Importance / 5,
        +!!t.Goal,
        Math.min(1, time / t.Minutes),
        Math.min(1, (t.skips || 0) / 3),
        special === t.Area ? 1 : 0.5,
      ];
      return {
        ...t,
        task: t,
        score: Object.keys(weights).reduce(
          (s, k, i) => s + p[k] * scores[i],
          0,
        ),
        why: [
          due <= 0 ? "Due now" : due < 7 ? "Due soon" : "",
          t.Goal ? "Goal linked" : "",
          special === t.Area ? "Mode priority" : "",
          "Priority " + t.Importance + "/5",
          t.Minutes <= time ? "Fits your time" : "Split session",
        ]
          .filter(Boolean)
          .join(" · "),
      };
    })
    .sort((a, b) => b.score - a.score);
}
export function grade(rows: Row[]) {
  let c = 0,
    total = 0;
  for (const r of rows)
    if (r.Points !== "" && r.Points != null) {
      c += +r.Credits;
      total += r.Credits * r.Points;
    }
  return { credits: c, value: c ? total / c : null };
}
export function award(t: Row, events: Row[], p: any, day: string) {
  const prior = events.filter(
    (e) =>
      e.Date === day &&
      e.Name === t.Name &&
      e.XP > 0 &&
      !events.some((r) => r.reversal && r.reversal === e.id),
  ).length;
  let base =
    t.Award === "Minutes" ? Math.min(t.Minutes, 120) * p.Minutes : p[t.Award];
  return Math.round(base / (1 + prior));
}
