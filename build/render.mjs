import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

// <x-name attr="…">slot</x-name> or <x-name attr="…"/>, rendered from src/components/name.html or name.js.
// HTML components: {{attr}}, {{attr|default}} and <slot/>. JS components: export default (attrs, slot, ctx) => html.
const OPEN = /<x-([a-z][\w-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>/;

const parseAttrs = text =>
  Object.fromEntries([...text.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map(([, name, value]) => [name, value ?? ""]));

function closingTag(html, name, from) {
  const tag = new RegExp(`<x-${name}(?=[\\s/>])[^>]*?(/?)>|</x-${name}>`, "g");
  tag.lastIndex = from;
  for (let depth = 1, m; (m = tag.exec(html)); ) {
    if (m[0].startsWith("</")) depth--;
    else if (!m[1]) depth++;
    if (!depth) return m;
  }
  throw new Error(`<x-${name}> is never closed`);
}

export function readPage(source, file) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(source);
  if (!m) return { file, raw: true, body: source };
  const meta = Object.fromEntries(m[1].split(/\r?\n/).map(line => {
    const i = line.indexOf(":");
    return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
  }));
  let head = "";
  const body = source.slice(m[0].length).replace(/<x-head>([\s\S]*?)<\/x-head>\s*/g, (_, html) => ((head += html.trim() + "\n"), ""));
  return { file, ...meta, head, body };
}

export async function createRenderer({ components: dir, images, data }) {
  const components = new Map();
  for (const file of await readdir(dir)) {
    const { name, ext } = path.parse(file);
    const full = path.join(dir, file);
    if (ext === ".html") components.set(name, (await readFile(full, "utf8")).trim());
    if (ext === ".js") components.set(name, (await import(`${pathToFileURL(full).href}?t=${Date.now()}`)).default);
  }

  function expand(html, ctx) {
    for (let m; (m = OPEN.exec(html)); ) {
      const [tag, name, attrText, selfClosing] = m;
      const component = components.get(name);
      if (!component) throw new Error(`${ctx.page.file}: there is no component called <x-${name}>`);
      const start = m.index + tag.length;
      const close = selfClosing ? null : closingTag(html, name, start);
      const slot = close ? html.slice(start, close.index).trim() : "";
      const attrs = parseAttrs(attrText);
      const result = typeof component === "function"
        ? component(attrs, slot, ctx)
        : component
            .replace(/\{\{([\w-]+)(?:\|([^}]*))?\}\}/g, (_, key, fallback = "") => attrs[key] ?? fallback)
            .replace(/<slot\s*\/>/g, () => slot);
      html = html.slice(0, m.index) + result.trim() + html.slice(close ? close.index + close[0].length : start);
    }
    return html;
  }

  return {
    page(page) {
      const ctx = { page, data, images, preloads: [] };
      const html = expand("<x-layout/>", ctx).replace("{{preloads}}", ctx.preloads.join("\n"));
      return html
        .replace(/<!--(?!\[)[\s\S]*?-->/g, "")
        .replace(/ (class|style)=""/g, "")
        .replace(/\s*\n\s*/g, "\n");
    },
  };
}
