import fs from "node:fs";
import sharp from "sharp";
for (const n of [192, 512])
  await sharp("public/logo.svg")
    .resize(n)
    .png()
    .toFile("dist/" + n + ".png");
const files = [
  "/",
  ...fs
    .readdirSync("dist", { recursive: true })
    .filter((x) => fs.statSync("dist/" + x).isFile() && x != "sw.js")
    .map((x) => "/" + x.replaceAll("\\", "/")),
];
fs.writeFileSync(
  "dist/sw.js",
  `const v='evolve-${Date.now()}';self.oninstall=e=>e.waitUntil(caches.open(v).then(c=>c.addAll(${JSON.stringify(files)})));self.onactivate=e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith('evolve-')&&k!==v).map(k=>caches.delete(k)))).then(()=>clients.claim()));self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(v).then(async c=>await c.match(e.request.mode==='navigate'?'/':e.request,{ignoreVary:true})||fetch(e.request)))};self.onnotificationclick=e=>{e.notification.close();e.waitUntil(clients.openWindow('/#'+e.notification.data))}`,
);
