import { animate } from "./frames.js";

// The faint CAD drawings behind Project Mission drift as the section scrolls through the viewport.
const section = document.getElementById("project-mission");
const layers = [...section.querySelectorAll(".cad-parallax-layer")].map(el => {
  const depth = name => parseFloat(el.dataset[`parallax${name}`]) || 0;
  return { el, x: depth("X"), y: depth("Y"), scale: depth("Scale"), rotate: depth("Rotate") };
});

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let target = 0; // -1 below the viewport's centre, 1 above it
  let position = 0;

  const measure = () => {
    const { top, height } = section.getBoundingClientRect();
    target = Math.max(-1, Math.min(1, (innerHeight / 2 - top - height / 2) / Math.max(innerHeight, height)));
  };
  const start = animate(section, () => {
    position += (target - position) * 0.12;
    return Math.abs(target - position) > 0.001;
  }, () => {
    for (const { el, x, y, scale, rotate } of layers) {
      el.style.setProperty("--parallax-x", `${(position * x).toFixed(2)}px`);
      el.style.setProperty("--parallax-y", `${(position * y).toFixed(2)}px`);
      el.style.setProperty("--parallax-scale", (Math.abs(position) * scale).toFixed(4));
      el.style.setProperty("--parallax-rotate", `${(position * rotate).toFixed(3)}deg`);
    }
  });

  const update = () => { measure(); start(); };
  measure();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
}
