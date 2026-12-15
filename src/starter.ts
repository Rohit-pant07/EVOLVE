import { catalog as c, reviewProjects } from "./defaults";
import type { Row } from "./engine";
import { modes } from "./engine";
import { schemas, shift, settings, date } from "./model";
export const versionTag = "personal-1";
export const groups = [
  "Main",
  "Milestone",
  "Roadmap",
  "Skill",
  "Block",
  "Pool",
  "Challenge",
  "Habit",
  "Speaking",
  "Badge",
  "Notice",
  "Reflection",
  "Training",
  "Project",
  "Creator Studio",
  "Books",
  "Reward",
  "Bucket List",
];
const hooks = [
  "Here is why I hit record today",
  "How many drafts are still on your phone?",
  "What would you do with one more hour?",
  "I edited the plan again. Did I start?",
  "Two lessons I would take back to day one",
  "Before your first set, ask this",
  "What happens when motivation leaves?",
  "My real timetable has two long commutes",
  "Where does training fit around lectures?",
  "What would I post if nobody watched?",
  "Confidence can come after the first take",
  "I tried to learn everything at once",
  "What does consistency look like on a bad day?",
  "Three things I would change in my training",
  "Why add weight to a pull-up?",
  "How would I learn analytics from scratch?",
  "What do machines and dashboards have in common?",
  "One promise I can keep before bed",
  "Who decided glasses could not be part of my look?",
  "One outfit, two small changes",
  "Would you choose discipline or talent?",
  "Would you choose respect or understanding?",
  "Restart at 18 or see what comes next?",
  "You see the result, where are the drafts?",
  "The camera was on. Then I froze.",
  "Can I fit a workout between classes?",
  "One point changed how I think about teamwork",
  "Which habit is quietly taking your time?",
  "What if my next task chose itself?",
  "What would I say to my younger self?",
];
const lessons =
  "Pick one reason to begin|Share a small imperfect draft|Trade ten minutes of scrolling for one action|Set a finish line before editing|Choose a routine you can sustain|Ask for feedback on form|Make the first step repeatable|Plan around your actual commute|Leave room for recovery|Measure learning before reach|Try a private rehearsal|Prioritize one skill this week|Keep a small fallback action|Review mistakes without copying unsafe routines|Track technique before load|Practice on a real dataset|Connect engineering questions to data|Keep a promise small enough to honor|Try frames that feel like you|Change one detail at a time|Give an example supporting your choice|Explain your choice to a friend|Consider what uncertainty teaches you|Compare progress against your own starting point|Record a ten-second first take|Adapt training to the time available|Name a teammate who helped|Replace one trigger with a concrete alternative|Design a tool for one daily problem|Write down one lesson worth sharing".split(
    "|",
  );
export function library(day: string) {
  const defs = schemas(day, {}),
    rows: Row[] = [];
  function add(
    kind: string,
    n: number | string,
    Name: string,
    fields: any = {},
  ) {
    const base = Object.fromEntries(
      Object.entries(defs[kind]).map(([k, v]) => [
        k,
        Array.isArray(v) ? v[0] : v,
      ]),
    );
    rows.push({
      ...base,
      id: "starter-" + kind + "-" + n,
      kind,
      Name,
      ...fields,
      seed: versionTag,
      sourceType: ["Main", "Milestone", "Badge", "Challenge"].includes(kind)
        ? "Target"
        : ["Block", "Pool", "Speaking"].includes(kind)
          ? "Estimate"
          : "Suggestion",
      rev: 1,
    });
  }
  c.main.forEach(({ steps, ...a }, i) => {
    add("Main", i, a.Name, {
      ...a,
      Target: [1, 6, 8, 100, 10000, 100, 80, 12, 8][i],
      "OR target": i === 4 ? 10000000 : 1,
    });
    steps.forEach((Name, j) =>
      add("Milestone", i + "-" + j, Name, {
        Track: a.Name,
        main: "starter-Main-" + i,
        Target:
          i === 8
            ? 1
            : Number(
                Name.match(
                  /\b[\d,]+(?= (?:SQL|analytical|business|behavioural|mock|workouts|content|reusable|tracked|followers|speaking|useful|focused|spontaneous))/,
                )?.[0].replaceAll(",", ""),
              ) || 1,
      }),
    );
  });
  c.road.forEach(([Name, Deliverable], i) =>
    add("Roadmap", i, Name, {
      Week: i + 1,
      Deliverable,
      Status: i ? "Future" : "Proposed",
    }),
  );
  c.skills.forEach((Name, i) =>
    add("Skill", i, Name, {
      Status:
        i < 19
          ? "Previously learned"
          : i < 24
            ? "New priority"
            : "Needs assessment",
      sourceType: "Reported background",
    }),
  );
  c.schedules.forEach((lines, i) =>
    lines.forEach((line, j) => {
      const [Name, n] = line.split(": ");
      const Area =
        i === 3
          ? "Academics"
          : i === 5 || /content/i.test(Name)
            ? "Creator Studio"
            : /english/i.test(Name)
              ? "English"
              : /reading/i.test(Name)
                ? "Books"
                : /academic/i.test(Name)
                  ? "Academics"
                  : /reflection|weekly/i.test(Name)
                    ? "General"
                    : "Career";
      add("Block", i + "-" + j, Name, {
        Mode: Object.keys(modes)[i],
        Minutes: parseInt(n),
        Area,
      });
    }),
  );
  c.pool.forEach((items, i) =>
    items.forEach((Name, j) =>
      add("Pool", i + "-" + j, Name, {
        Day: i + 1,
        Minutes: [
          [10, 10, 10, 5, 5, 5],
          [10, 10, 5, 10, 5],
          [5, 10, 10, 5, 5, 5],
          [10, 10, 5, 15, 5],
          [15, 5, 10, 15],
          [5, 20, 20, 15, 10, 10],
          [10, 10, 10, 15, 10, 5],
        ][i][j],
        Importance: j === 0 ? 5 : 4,
        Laptop:
          /CSV|Pandas|NumPy|columns|merge|groupby|visualizations|charts|Clean and|exploratory/.test(
            Name,
          ),
        Area: /English|speaking/.test(Name)
          ? "English"
          : /reel|content/.test(Name)
            ? "Creator Studio"
            : /weekly review|schedule/.test(Name)
              ? "General"
              : "Career",
      }),
    ),
  );
  c.projects.forEach(([Name, Notes], i) => add("Project", i, Name, { Notes }));
  reviewProjects.forEach((Name, i) =>
    add("Project", i + 4, Name, {
      Status: "For review",
      sourceType: "Reported background",
    }),
  );
  [
    "Weighted pull-up",
    "Weighted dip",
    "Bench press technique",
    "Squat",
    "Calisthenics",
    "Shoulder mobility",
    "Volleyball conditioning",
  ].forEach((Name, i) =>
    add("Training", i, Name, {
      Notes:
        "Record baseline only on a planned training day. Respect pain and recovery.",
    }),
  );
  ["The Analyst Awakens", ...c.boss].forEach((Name, i) =>
    add("Challenge", i, Name, {
      Cycle: "Weekly",
      Active: i === 0,
      Requirements: i
        ? Name
        : "Complete a small EDA project. Clean one dataset, answer five analytical questions, create three visualizations, write five business observations and a project summary.",
    }),
  );
  c.monthly.forEach((x, i) =>
    add("Challenge", i + 16, x.split(" — ")[0], {
      Cycle: "Monthly",
      Active: !i,
      Requirements: x.split(" — ")[1],
    }),
  );
  const match = [
    "tomorrow|schedule|planning",
    "",
    "",
    "",
    "reflect|review",
    "read",
    "idea|hook",
    "recall",
    "workout",
    "vocabulary",
    "organize",
    "screen time",
    "weekly review",
    "schedule|commitments",
    "review.*project",
    "content analytics",
    "placement tracker",
    "academic deadlines",
  ];
  c.habits.forEach((Name, i) =>
    add("Habit", i, Name, {
      Frequency: i < 5 ? "Core" : i < 12 ? "Optional" : "Weekly",
      Match: match[i],
      Area: i === 1 ? "Career" : i === 2 ? "English" : "",
    }),
  );
  c.ideas.forEach((Name, i) => {
    const Category = [4, 5, 8, 13, 14, 25, 26].includes(i)
      ? "Fitness"
      : [18, 19].includes(i)
        ? "Fashion"
        : i >= 20 && i <= 22
          ? "Would you rather"
          : [15, 16, 28].includes(i)
            ? "Education"
            : [0, 7, 9, 29].includes(i)
              ? "Personal"
              : "Self-improvement";
    add("Creator Studio", i, Name, {
      Stage: "Idea",
      Date: "",
      Category,
      Pillar:
        (
          {
            1: "Fear of judgement",
            3: "Perfectionism",
            6: "Discipline",
            7: "College life",
            12: "Discipline",
            24: "Fear of judgement",
          } as any
        )[i] || Category,
      Hook: hooks[i],
      Message: lessons[i],
      Format:
        Category === "Would you rather"
          ? "Two-choice poll"
          : i % 2
            ? "Voiceover with B-roll"
            : "Direct to camera",
      Effort: i % 2 ? 45 : 20,
      Audience:
        Category === "Education"
          ? "Aspiring analysts"
          : Category === "Fitness"
            ? "Students who train"
            : "College students and new creators",
      Takeaway: lessons[i],
      Question:
        Category === "Would you rather"
          ? "Which one and why?"
          : "What would you try first?",
    });
  });
  c.english.forEach((Name, i) =>
    add("Speaking", i, Name, {
      Minutes: 1 + Math.floor(i / 4),
      Preparation: 30,
    }),
  );
  c.books.forEach((x, i) =>
    add("Books", i, x.split(" — ")[0], { Author: x.split(" — ")[1] }),
  );
  c.rewards.forEach((x, i) =>
    add("Reward", i, x.split(":")[0], { Price: parseInt(x.split(":")[1]) }),
  );
  c.badges.forEach(([Name, Condition], i) =>
    add("Badge", i, Name, {
      Condition,
      Threshold: [1, 1, 25, 100, 25, 50, 10, 30, 3, 5, 3, 1, 5, 80, 1][i],
    }),
  );
  c.messages.forEach((Name, i) =>
    add("Notice", i, Name, {
      Period:
        i < 3
          ? "Morning"
          : i < 5
            ? "Free"
            : i < 7
              ? "Accountability"
              : i < 10
                ? "Evening"
                : "Achievement",
    }),
  );
  for (let i = 0; i < 8; i += 2)
    add("Reflection", i, c.journal[i], { Prompts: c.journal[i + 1] });
  c.bucket.forEach((Name, i) =>
    add("Bucket List", i, Name, {
      Category: [5, 6].includes(i)
        ? "Travel"
        : i === 10
          ? "Purchase"
          : "Life milestone",
    }),
  );
  return rows;
}
export function initialize(existing: Row[], today = date("Asia/Kolkata")) {
  const id = "seed-" + versionTag;
  if (existing.some((r) => r.id === id)) return [];
  const added = library(today).filter(
    (r) =>
      !existing.some(
        (x) =>
          x.id === r.id ||
          (x.kind === r.kind &&
            x.Name?.trim().toLowerCase() === r.Name.toLowerCase()),
      ),
  );
  return [
    ...added,
    {
      id,
      kind: "SeedLog",
      Name: versionTag,
      Date: today,
      added: added.length,
      preserved: existing.length,
      rev: 1,
    },
  ];
}
