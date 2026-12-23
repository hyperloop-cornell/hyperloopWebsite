import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import esbuild from "esbuild";
import postcss from "postcss";
import tailwind from "tailwindcss";
import { createRenderer, readPage } from "./render.mjs";
import { createImages } from "./images.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src");
const PUBLIC = path.join(ROOT, "public");
const DIST = path.join(ROOT, "dist");
const TARGET = ["chrome105", "firefox110", "safari15.6"];

// Addresses that were public before the reorganization and may be linked from elsewhere.
const LEGACY_PATHS = {
  "papers/engineering-design-document.pdf": "res/research_papers/engineering-design-document.pdf",
  "papers/technical-aspects.pdf": "res/research_papers/technical-aspects.pdf",
  "papers/socio-economic-aspects.pdf": "res/research_papers/socio-economic-aspects.pdf",
  "images/photos/team-spring-2025.avif": "res/2025springhyperloop.avif",
};

const hash = data => createHash("sha256").update(data).digest("hex").slice(0, 8);
const tailwindConfig = createRequire(import.meta.url)("./tailwind.config.cjs");

async function files(dir, ext) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter(e => e.isFile() && (!ext || e.name.endsWith(ext)))
    .map(e => path.relative(dir, path.join(e.parentPath, e.name)).replaceAll("\\", "/"))
    .sort();
}

export async function build() {
  const started = performance.now();
  const out = new Map(); // served path -> contents, for everything the build writes itself
  const versions = new Map(); // "/css/site.css" -> content hash

  // Adds ?v=<hash> to every reference to one of our own files, so browsers can cache them for good.
  const addVersions = text =>
    text.replace(/\/(?:css|js|fonts|video|papers)\/[\w./-]+\.\w+/g, url => {
      const v = versions.get(url);
      return v ? `${url}?v=${v}` : url;
    });

  const images = await createImages({
    source: path.join(PUBLIC, "images"),
    cache: path.join(ROOT, ".cache/images"),
  });

  // Pages
  const data = { roster: JSON.parse(await readFile(path.join(SRC, "data/members.json"), "utf8")) };
  const render = await createRenderer({ components: path.join(SRC, "components"), images, data });
  const pages = new Map();
  for (const file of await files(path.join(SRC, "pages"), ".html")) {
    const page = readPage(await readFile(path.join(SRC, "pages", file), "utf8"), file);
    pages.set(file, page.raw ? page.body : render.page(page));
  }

  // Static files, then CSS and JS (which refer to them)
  for (const dir of ["fonts", "video", "papers"]) {
    for (const file of await files(path.join(PUBLIC, dir))) {
      versions.set(`/${dir}/${file}`, hash(await readFile(path.join(PUBLIC, dir, file))));
    }
  }

  const scripts = path.join(SRC, "scripts");
  const js = await esbuild.build({
    entryPoints: ["site", "home", "members", "research"].map(n => path.join(scripts, `${n}.js`)),
    bundle: true, minify: true, format: "iife", target: TARGET, write: false, outdir: "js",
  });
  for (const f of js.outputFiles) out.set(`js/${path.basename(f.path)}`, f.text);

  const styles = path.join(SRC, "styles");
  const css = await esbuild.build({
    entryPoints: ["site", "home", "members", "research"].map(n => path.join(styles, `${n}.css`)),
    bundle: true, write: false, outdir: "css", external: ["/fonts/*", "/images/*"], logLevel: "error",
  });
  const content = [...pages.values(), ...js.outputFiles.map(f => f.text)].map(raw => ({ raw }));
  await Promise.all(css.outputFiles.map(async f => {
    const { css: compiled } = await postcss([tailwind({ ...tailwindConfig, content })]).process(f.text, { from: undefined });
    const min = await esbuild.transform(compiled, { loader: "css", minify: true, target: TARGET });
    out.set(`css/${path.basename(f.path)}`, addVersions(min.code));
  }));
  for (const [file, text] of out) versions.set(`/${file}`, hash(text));

  for (const [file, html] of pages) out.set(file, addVersions(html));

  // Service worker: changes whenever anything it precaches does
  const precache = [...out.keys()].filter(f => /\.(html|css|js)$/.test(f) && !/^(404|news|archived)/.test(f)).sort();
  const sw = await esbuild.build({
    entryPoints: [path.join(scripts, "sw.js")], minify: true, target: TARGET, write: false,
    define: { PRECACHE: JSON.stringify(precache.map(f => addVersions(`/${f}`).replace(/index\.html$/, ""))) },
  });
  out.set("sw.js", sw.outputFiles[0].text);

  // Write
  await rm(DIST, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); // Windows: a file may still be open in the dev server
  await cp(PUBLIC, DIST, { recursive: true, filter: src => path.relative(PUBLIC, src).split(path.sep)[0] !== "images" });
  await Promise.all([...out].map(async ([file, text]) => {
    await mkdir(path.join(DIST, path.dirname(file)), { recursive: true });
    await writeFile(path.join(DIST, file), text);
  }));
  const encoded = await images.write(path.join(DIST, "images"));
  await images.writeIcons(DIST);
  for (const [from, to] of Object.entries(LEGACY_PATHS)) {
    await cp(path.join(PUBLIC, from), path.join(DIST, to), { recursive: true });
  }

  console.log(`Built ${pages.size} pages in ${((performance.now() - started) / 1000).toFixed(1)}s (${encoded.total} images, ${encoded.fresh} new)`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await build();
