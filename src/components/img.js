// <x-img src="photos/team-lawn.avif" alt="…" sizes="100vw"/>, path relative to public/images.
//   eager     visible on load, so don't lazy-load
//   priority  the page's main image: requested from the <head>, along with the CSS
//   deferred  no download until a script copies data-srcset/data-src over (slideshow photos)
export default (attrs, _slot, { images, preloads }) => {
  const { src, sizes = "100vw", eager, priority, deferred, ...rest } = attrs;
  const { variants, webp, width, height } = images.get(src);
  const lazy = eager === undefined && priority === undefined;
  const prefix = deferred === undefined ? "" : "data-";
  const srcset = list => list.map(v => `${v.url} ${v.width}w`).join(", ");
  const files = webp || variants;
  const fallback = files.find(v => v.width >= 800) ?? files.at(-1);
  const all = {
    [`${prefix}src`]: fallback.url,
    ...(files.length > 1 && { [`${prefix}srcset`]: srcset(files), sizes }),
    width, height, alt: "", ...rest,
    ...(lazy && { loading: "lazy" }),
    ...(priority !== undefined && { fetchpriority: "high" }),
    decoding: "async",
  };
  if (priority !== undefined) {
    preloads.push(`<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset(variants)}" imagesizes="${sizes}" fetchpriority="high"/>`);
  }
  const img = `<img ${Object.entries(all).map(([k, v]) => `${k}="${v}"`).join(" ")}/>`;
  return webp ? `<picture><source type="image/avif" srcset="${srcset(variants)}" sizes="${sizes}"/>${img}</picture>` : img;
};
