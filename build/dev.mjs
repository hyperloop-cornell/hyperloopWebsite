import { createReadStream, existsSync, statSync, watch } from "node:fs";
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

const rebuild = () => build().catch(err => console.error(`Build failed: ${err.message}`));
await rebuild();

let timer;
for (const dir of ["src", "public"]) {
  watch(path.join(ROOT, dir), { recursive: true }, () => {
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
