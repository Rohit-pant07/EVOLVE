import { openDB } from "idb";
import { initialize } from "./starter";
import { seed, uid } from "./model";
import type { Row } from "./engine";
const db = await openDB("evolve", 1, {
  upgrade(d) {
    d.createObjectStore("records", { keyPath: "id" });
    d.createObjectStore("meta");
  },
});
export let version = "";
export async function read() {
  let t = db.transaction(["meta", "records"], "readwrite"),
    m = t.objectStore("meta"),
    r = t.objectStore("records");
  version = await m.get("version");
  if (!version) {
    version = uid();
    await m.put(version, "version");
    for (const a of seed()) await r.put({ ...a, updated: Date.now(), rev: 1 });
  }
  let rows = await r.getAll();
  if (rows.length) {
    const additions = initialize(rows);
    if (additions.length) {
      version = uid();
      await m.put(version, "version");
      for (let a of additions) {
        let item = { ...a, updated: Date.now() };
        await r.add(item);
        rows.push(item);
      }
    }
  }
  await t.done;
  return rows as Row[];
}
export async function write(changes: Row[], replace = false) {
  let t = db.transaction(["meta", "records"], "readwrite"),
    m = t.objectStore("meta"),
    r = t.objectStore("records");
  if (version !== (await m.get("version")))
    throw Error("Changed in another window. Reload before editing.");
  if (replace) await r.clear();
  for (let a of changes) await r.put(a);
  const v = uid();
  await m.put(v, "version");
  await t.done;
  version = v;
}
