import { createReadStream, existsSync, readdirSync, statSync, watch } from "node:fs";
import http from "node:http";
import path from "node:path";
import { build } from "./build.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const PORT = process.env.PORT ?? 8000;
const TYPES = {
  html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript", json: "application/json", xml: "application/xml",
  avif: "image/avif", jpg: "image/jpeg", png: "image/png", woff2: "font/woff2", mp4: "video/mp4", pdf: "application/pdf",
};

const WATCHED = ["src", "public"].map(dir => path.join(ROOT, dir));

// Every watched file with its size and modified time. Windows also reports a change when a file is only
// read (as the build itself does), so this is what tells a real edit apart.
const snapshot = () => WATCHED.flatMap(dir => readdirSync(dir, { recursive: true }).map(name => {
  const info = statSync(path.join(dir, name), { throwIfNoEntry: false });
  return info?.isFile() ? `${dir}/${name}:${info.size}:${info.mtimeMs}` : "";
})).join("\n");

// One build at a time: builds share dist/, so a save during a build waits for it and then builds again.
let built, building = false;
async function rebuild() {
  if (building) return;
  building = true;
  try {
    for (let now; (now = snapshot()) !== built; ) {
      built = now;
      await build().catch(err => console.error(`Build failed: ${err.message}`));
    }
  } finally {
    building = false;
  }
}
await rebuild();

let timer;
for (const dir of WATCHED) {
  watch(dir, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(rebuild, 150);
  });
}

http.createServer((req, res) => {
  let file = path.join(DIST, decodeURIComponent(new URL(req.url, "http://localhost").pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!existsSync(file) && existsSync(`${file}.html`)) file += ".html";
  const found = file.startsWith(DIST) && existsSync(file);
  if (!found) file = path.join(DIST, "404.html");
  res.writeHead(found ? 200 : 404, { "content-type": TYPES[path.extname(file).slice(1)] ?? "application/octet-stream", "cache-control": "no-store" });
  createReadStream(file).on("error", () => res.end()).pipe(res);
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
