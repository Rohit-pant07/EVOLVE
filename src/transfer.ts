import type { Row } from "./engine";
const bytes = new TextEncoder();
async function key(password: string, salt: Uint8Array<ArrayBuffer>) {
  const raw = await crypto.subtle.importKey(
    "raw",
    bytes.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, hash: "SHA-256", iterations: 600000 },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function protect(data: string, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const result = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await key(password, salt),
    bytes.encode(data),
  );
  const chunks = new Uint8Array(result);
  let out = "";
  for (let i = 0; i < chunks.length; i += 16000)
    out += String.fromCharCode(...chunks.slice(i, i + 16000));
  return JSON.stringify({
    format: "EVOLVE-1",
    salt: [...salt],
    iv: [...iv],
    data: btoa(out),
  });
}
export async function restore(data: string, password: string) {
  const b = JSON.parse(data);
  if (b.format !== "EVOLVE-1") return b;
  const raw = Uint8Array.from(atob(b.data), (x: string) => x.charCodeAt(0));
  const result = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(b.iv) },
    await key(password, new Uint8Array(b.salt)),
    raw,
  );
  return JSON.parse(new TextDecoder().decode(result));
}
export function calendar(tasks: Row[]) {
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const clean = (s: string) =>
    s
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n|\r/g, "\\n")
      .replace(/([,;])/g, "\\$1");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EVOLVE//Planner//EN",
    ...tasks
      .filter((t) => !t.done && t.Date)
      .flatMap((t) => [
        "BEGIN:VEVENT",
        "UID:" + clean(t.id) + "@evolve.local",
        "DTSTAMP:" + stamp,
        "SUMMARY:" + clean(t.Name),
        ...(t.Start
          ? [
              "DTSTART:" +
                t.Date.replaceAll("-", "") +
                "T" +
                t.Start.replace(":", "") +
                "00",
              "DURATION:PT" + Math.ceil(t.Minutes) + "M",
            ]
          : ["DTSTART;VALUE=DATE:" + t.Date.replaceAll("-", "")]),
        "END:VEVENT",
      ]),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
