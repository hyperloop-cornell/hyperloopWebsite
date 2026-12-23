import { copyFile, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";

// Each photo in public/images is resized to these widths (never upscaled) and saved as AVIF.
// webp also saves WebP copies, for Safari versions without AVIF.
// crop trims the sides to this width:height ratio, for photos that are only ever shown that narrow.
const PRESETS = {
  default: { widths: [400, 800, 1200, 1600, 2000], quality: 56 },
  team: { widths: [280, 560, 820], quality: 58, crop: 1.1 },
  art: { widths: [600, 1200], quality: 46 },
  hero: { widths: [800, 1328, 2000, 2654], quality: 76, chroma: "4:4:4", webp: true },
  news: { widths: [240, 480, 1200, 2000], quality: 60, chroma: "4:4:4" },
  research: { widths: [360, 714, 1400], quality: 58, chroma: "4:4:4" },
  subteams: { widths: [400, 800, 1200, 1600], quality: 56, chroma: "4:4:4" },
  sponsors: { widths: [320, 480], quality: 70, chroma: "4:4:4" },
  brand: { widths: [160, 240], quality: 70, chroma: "4:4:4" },
};
const EFFORT = 5;

const hash = (...parts) => {
  const h = createHash("sha256");
  parts.forEach(p => h.update(p));
  return h.digest("hex").slice(0, 8);
};

export async function createImages({ source, cache }) {
  const sources = new Map();
  const wanted = new Map(); // output path -> how to make it

  const entries = (await readdir(source, { recursive: true, withFileTypes: true })).filter(e => e.isFile());
  await Promise.all(entries.map(async e => {
    const file = path.join(e.parentPath, e.name);
    const key = path.relative(source, file).replaceAll("\\", "/");
    const [data, { width, height }] = await Promise.all([readFile(file), sharp(file).metadata()]);
    const preset = PRESETS[key.split("/")[0]] ?? PRESETS.default;
    const cropped = preset.crop ? Math.min(width, Math.round(height * preset.crop)) : width;
    sources.set(key, { file, data, preset, width: cropped, height });
  }));

  function get(key) {
    const src = sources.get(key);
    if (!src) throw new Error(`public/images/${key} does not exist`);
    const { preset, width, height } = src;
    const largest = Math.min(width, preset.widths.at(-1));
    const widths = [...preset.widths.filter(w => w < largest), largest];
    const version = hash(src.data, JSON.stringify(preset), String(EFFORT));
    const versionsAs = format => widths.map(w => {
      const file = `${key.replace(/\.\w+$/, "")}-${w}.${format}`;
      wanted.set(file, { src, width: w, version, format });
      return { width: w, url: `/images/${file}?v=${version}` };
    });
    return { variants: versionsAs("avif"), webp: preset.webp && versionsAs("webp"), width: largest, height: Math.round((height * largest) / width) };
  }

  async function encode(file, { src, width, version, format }) {
    const cached = path.join(cache, `${file.replaceAll("/", "_")}.${version}`);
    if (await stat(cached).catch(() => null)) return { cached, fresh: false };
    const height = Math.round((src.height * width) / src.width);
    const { quality, chroma = "4:2:0" } = src.preset;
    const resized = sharp(src.data).resize(width, height, { fit: "cover", position: "centre" });
    const data = await (format === "webp"
      ? resized.webp({ quality: 82, effort: 5 })
      : resized.avif({ quality, effort: EFFORT, chromaSubsampling: chroma })
    ).toBuffer();
    await writeFile(cached, data);
    return { cached, fresh: true };
  }

  return {
    get,
    async write(dist) {
      await mkdir(cache, { recursive: true });
      const queue = [...wanted];
      let fresh = 0;
      const worker = async () => {
        for (let job; (job = queue.pop()); ) {
          const [file, spec] = job;
          const result = await encode(file, spec);
          if (result.fresh) fresh++;
          await mkdir(path.dirname(path.join(dist, file)), { recursive: true });
          await copyFile(result.cached, path.join(dist, file));
        }
      };
      await Promise.all(Array.from({ length: 4 }, worker));
      return { total: wanted.size, fresh };
    },
    // Browser icons, and a JPEG for link previews (many apps can't show AVIF)
    async writeIcons(dist) {
      const icon = sources.get("brand/icon.png").data;
      await sharp(icon).resize(96).png({ palette: true }).toFile(path.join(dist, "favicon.png"));
      await sharp(icon).resize(180).flatten({ background: "#0c1324" }).png({ palette: true }).toFile(path.join(dist, "apple-touch-icon.png"));
      await sharp(sources.get("photos/team-spring-2025.avif").data)
        .resize(1068, 560, { fit: "cover", position: "centre" })
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(path.join(dist, "images/share.jpg"));
    },
  };
}
