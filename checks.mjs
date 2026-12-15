import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch({ channel: "msedge" });
try {
  const c = await b.newContext(),
    p = await c.newPage();
  p.setDefaultTimeout(6500);
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e);
    errors.push(e);
  });
  const load = async () => {
    await p.goto("http://localhost:4173");
    await p.getByText("Main missions", { exact: false }).first().waitFor();
  };
  const db = async () =>
    p.evaluate(async () => {
      let d = await new Promise((r) => {
        let x = indexedDB.open("evolve");
        x.onsuccess = () => r(x.result);
      });
      const a = await new Promise((r) => {
        let x = d.transaction("records").objectStore("records").getAll();
        x.onsuccess = () => r(x.result);
      });
      d.close();
      return a;
    });
  await load();
  const a = await db(),
    group = (k) => a.filter((t) => t.kind === k);
  const stats = Object.fromEntries(
    [...new Set(a.map((t) => t.kind))].map((k) => [k, group(k).length]),
  );
  console.log(stats, a.length, group("SeedLog"));
  for (let [k, n] of Object.entries({
    Main: 9,
    Roadmap: 24,
    "Creator Studio": 30,
    Speaking: 20,
    Books: 12,
    Event: 0,
    Pool: 38,
    Reward: 9,
    Skill: 33,
    Challenge: 28,
    Badge: 15,
    Habit: 18,
  }))
    assert.equal(group(k).length, n);
  for (let [mode, limit] of Object.entries({
    College: 60,
    Holiday: 180,
    Weekend: 240,
    Examination: 60,
    Placement: 60,
    Content: 180,
  }))
    assert.equal(
      group("Block")
        .filter((x) => x.Mode === mode)
        .reduce((n, t) => n + t.Minutes, 0),
      limit,
    );
  assert.equal(a.filter((t) => t.Active).length, 2);
  assert.equal(
    group("Creator Studio").filter((t) => t.Stage !== "Idea").length,
    0,
  );
  assert.equal(
    group("Books").filter((t) => t.Page || t.Status !== "Want to read").length,
    0,
  );
  const click = async (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await p.evaluate(async () => navigator.serviceWorker.ready.then(() => true));
  for (let w of [360, 390, 768, 1366, 1920]) {
    await p.setViewportSize({ width: w, height: 860 });
    assert(
      await p.evaluate(
        () => innerWidth >= document.documentElement.scrollWidth,
      ),
      w + " overflow",
    );
    if (w === 390 || w === 1366)
      await p.screenshot({ path: "personal" + w + ".png" });
  }
  for (let [k, target] of [
    ["View roadmap", "Career"],
    ["All habits", "Missions"],
    ["Read · Atomic Habits", "Books"],
    ["30 content ideas", "Creator Studio"],
    ["Reward store", "Rewards"],
    ["Personalization Center", "Settings"],
  ]) {
    await click(k);
    await p
      .getByRole("heading", { name: target, exact: true })
      .first()
      .waitFor();
    await click("Home");
  }
  await click("Daily reflection");
  await p.getByRole("dialog").waitFor();
  await click("Close");
  await click("Profile");
  assert.equal(await p.locator(".earned").count(), 0);
  await click("Home");
  await p.reload();
  await p.getByText("The Analyst Awakens").first().waitFor();
  assert.equal((await db()).length, a.length);
  await p.evaluate(async () => {
    let d = await new Promise((r) => {
      let x = indexedDB.open("evolve");
      x.onsuccess = () => r(x.result);
    });
    let t = d.transaction("records", "readwrite"),
      r = t.objectStore("records");
    r.clear();
    r.put({
      kind: "Event",
      id: "historic",
      Name: "Sample",
      XP: 42,
      Coins: 8,
      Date: "2026-01-01",
      updated: 1,
      rev: 1,
    });
    r.put({
      kind: "Books",
      id: "custom",
      Name: "Deep Work",
      Page: 77,
      rev: 5,
      updated: 1,
    });
    r.put({
      kind: "Reward",
      id: "starter-Reward-0",
      Name: "Edited",
      Price: 99,
      rev: 3,
      updated: 1,
    });
    r.put({
      kind: "Books",
      id: "starter-Books-0",
      Name: "Atomic Habits",
      deleted: true,
      rev: 2,
      updated: 1,
    });
    await new Promise((r) => (t.oncomplete = r));
    d.close();
  });
  await p.reload();
  await p.getByText("42 / 100 XP").waitFor();
  let upgraded = await db();
  assert.equal(
    upgraded.filter((t) => t.kind === "Books" && t.Name === "Deep Work").length,
    1,
  );
  assert.equal(upgraded.find((t) => t.id === "custom").Page, 77);
  assert.equal(upgraded.find((t) => t.id === "starter-Reward-0").Price, 99);
  assert.equal(upgraded.find((t) => t.id === "starter-Books-0").deleted, true);
  await c.setOffline(true);
  await p.reload();
  await p.getByText("42 / 100 XP").waitFor();
  assert.deepEqual(await db(), upgraded);
  await click("Settings");
  await p.getByLabel("Default library").selectOption("Books");
  p.on("dialog", (d) => d.accept());
  await click("Undo untouched Books defaults (10)");
  await p.getByText("Preview missing defaults · 11").waitFor();
  await p.getByText("Preview missing defaults · 11").click();
  await click("Restore");
  await p.getByText("Preview missing defaults · 10").waitFor();
  assert.equal((await db()).find((t) => t.id === "custom").Page, 77);
  assert.equal(errors.length, 0);
  console.log(
    "Seed counts, schedules, links, migration, offline persistence, undo, restore passed",
  );
  await c.close();
} finally {
  await b.close();
}
