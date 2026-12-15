import { protect, restore, calendar } from "./src/transfer.ts";
const testdata = { name: "₹ Private journal" };
const encrypted = await protect(JSON.stringify(testdata), "twelve letters");
if (
  JSON.stringify(await restore(encrypted, "twelve letters")) !==
  JSON.stringify(testdata)
)
  throw Error("Decryption");
if (
  !calendar([
    { id: "a", Name: "SQL", Date: "2026-12-13", Start: "12:30", Minutes: 20 },
  ]).includes("20261213T123000")
)
  throw Error("Calendar");
import assert from "node:assert/strict";
import { plan, grade, level, weights, award, awards } from "./src/engine.ts";
import { chromium } from "playwright";
const d = "2026-12-13",
  t = { Name: "Study", Minutes: 45, Date: d, Importance: 4, Award: "Minutes" };
assert.equal(plan([t], d, 30, weights).length, 0);
assert.equal(plan([{ ...t, Split: true }], d, 30, weights).length, 1);
assert.equal(plan([{ ...t, Laptop: true }], d, 60, weights).length, 0);
assert.equal(plan([{ ...t, Requires: "x" }], d, 60, weights).length, 0);
assert.equal(
  grade([
    { Credits: 2, Points: 6 },
    { Credits: 4, Points: 9 },
  ]).value,
  8,
);
assert.equal(grade([]).value, null);
assert.equal(award(t, [], awards, d), 45);
assert.equal(award(t, [{ ...t, XP: 45 }], awards, d), 23);
console.log(
  "100 daily XP over 1, 12, 48 months",
  [30, 365, 1460].map((n) => level(n * 100).l),
);
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const c = await browser.newContext({
      acceptDownloads: true,
      permissions: ["notifications"],
    }),
    p = await c.newPage();
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => console.error(e));
  p.on("requestfailed", (r) => console.log(r.url(), r.failure()));
  await p.goto("http://localhost:4173");
  const button = (name) => p.getByRole("button", { name, exact: true }).first(),
    click = (name) => button(name).click(),
    fill = (name, v) =>
      p.getByLabel(name, { exact: true }).first().fill(String(v)),
    has = async (s) => p.getByText(s, { exact: false }).first().waitFor();
  await has("No recorded days");
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  for (let width of [1366, 1920, 768, 390, 360]) {
    await p.setViewportSize({ width, height: 900 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if ([1366, 390].includes(width))
      await p.screenshot({ path: "check" + width + ".png" });
  }
  await click("Quick add");
  await click("Goal");
  await fill("Name", "Test SQL");
  await click("Save");
  await p.locator("header button").first().click();
  await click("Goals");
  await p
    .locator("article")
    .filter({ hasText: "Test SQL" })
    .getByText("Mission", { exact: true })
    .click();
  await fill("Name", "One query");
  await fill("Minutes", 10);
  await click("Save");
  await click("Home");
  await p.locator(".between button").first().click();
  await p.locator("select").first().selectOption("College");
  await click("Save");
  await has("55 min");
  await click("Start next task");
  await click("Pause");
  await p.reload();
  await p.locator('[title="Focus timer"]').click();
  await p
    .getByRole("dialog")
    .getByText(/^(10:00|09:5[0-9])$/)
    .waitFor();
  await click("End session");
  await click("Free Period");
  await click("10");
  await p
    .locator("[role=dialog] .row")
    .filter({ hasText: "One query" })
    .getByLabel("Start")
    .click();
  await click("Pause");
  await click("Resume");
  await click("Complete mission");
  await has("10 / 100 XP");
  await click("Missions");
  await click("Undo");
  await click("Home");
  await has("0 / 100 XP");
  await p
    .locator(".row")
    .filter({ hasText: "One query" })
    .getByLabel("Complete")
    .click();
  await has("10 / 100 XP");
  await c.setOffline(true);
  await p.reload();
  console.log((await p.locator("body").innerText()).slice(0, 500));
  await has("10 / 100 XP");
  await c.setOffline(false);
  console.log(
    "Mobile goal, schedule, focus, XP reversal and offline restart passed",
  );
  await p.setViewportSize({ width: 1366, height: 850 });
  await click("Fitness");
  await click("Add Fitness");
  await fill("Name", "Dips");
  await fill("Bodyweight used kg", 60);
  await click("Save");
  await has("1800 kg volume");
  await click("Copy workout");
  await fill("Load kg", 10);
  await click("Save");
  await has("2100 kg volume");
  await click("Books");
  await click("Add Books");
  await fill("Name", "Test Book");
  await fill("Pages", 300);
  await click("Save");
  await p
    .locator("article")
    .filter({ hasText: "Test Book" })
    .getByText("Edit", { exact: true })
    .click();
  await fill("Page", 42);
  await click("Save");
  await has("Page · 42");
  await click("Rewards");
  await click("Add Reward");
  await fill("Name", "Film");
  await fill("Price", 2);
  await click("Save");
  p.on("dialog", (x) => {
    console.log(x.message());
    x.accept();
  });
  await click("Redeem · 2");
  await has("0 coins");
  await click("Redeem · 2");
  await click("Settings");
  const dl = p.waitForEvent("download");
  await click("JSON backup");
  const path = await (await dl).path();
  await click("Books");
  await p
    .locator("article")
    .filter({ hasText: "Test Book" })
    .getByText("Edit", { exact: true })
    .click();
  await fill("Page", 52);
  await click("Save");
  await has("Page · 52");
  await click("Settings");
  await Promise.all([
    p.waitForEvent("load"),
    p.locator("input[type=file]").setInputFiles(path),
  ]);
  await has("Dashboard");
  await click("Books");
  await has("Page · 42");
  console.log("Desktop workout, books, reward, backup passed");
  for (let width of [1366, 360]) {
    await p.setViewportSize({ width, height: 850 });
    for (let k of await p.locator("aside>button").allTextContents()) {
      if (width === 360) await p.locator("header button").first().click();
      await p
        .locator("aside")
        .getByRole("button", { name: k, exact: true })
        .click();
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        k + width,
      );
    }
  }
  console.log("Navigation passed");
  await p.setViewportSize({ width: 1366, height: 850 });
  await click("Home");
  const second = await c.newPage();
  await second.goto("http://localhost:4173");
  await second.getByText("10 / 100 XP").waitFor();
  await click("Add");
  await fill("Name", "Cross-tab check");
  await click("Save");
  await second.waitForEvent("load", { timeout: 2000 }).catch(() => {});
  await second
    .getByRole("button", { name: "Missions", exact: true })
    .first()
    .click();
  await second.getByText("Cross-tab check", { exact: true }).last().waitFor();
  assert.equal(
    await second.locator(".row").filter({ hasText: "Cross-tab check" }).count(),
    1,
  );
  await second.close();
  await click("Reminders");
  await click("Test reminder");
  await p.waitForFunction(async () =>
    (await (await navigator.serviceWorker.ready).getNotifications()).some(
      (n) => n.data === "Missions",
    ),
  );
  console.log("Tab sync and notification registration passed");
  await p.evaluate(async () => {
    for (let n of await (
      await navigator.serviceWorker.ready
    ).getNotifications())
      n.close();
  });
  await c.close();
} finally {
  await browser.close();
}
