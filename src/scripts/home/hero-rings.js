import { animate } from "./frames.js";

// The hero's corner rings spin up and back down on load, and again on every scroll. Neighbours turn opposite ways.
const SPEEDS = [1, 0.75, 0.55, 0.4, 0.28, 0.18]; // outermost first
const LOAD = { peak: 60, end: 120 }; // steps, 60 per second
const SCROLL = { peak: 30, end: 80 };

const box = document.querySelector(".ph-ring");
const rings = [...box.children].map((el, i) => ({ el, speed: SPEEDS[i] * (i % 2 ? -1 : 1), angle: 0, velocity: 0 }));

const push = (t, { peak, end }) => 2.2 * (t < peak ? (t / peak) ** 2 : Math.max(0, 1 - (t - peak) / (end - peak)));

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let sinceLoad = 0;
  let sinceScroll = Infinity;

  const start = animate(box, () => {
    const drive = push(sinceLoad++, LOAD) + (sinceScroll < Infinity ? push(sinceScroll++, SCROLL) : 0);
    for (const ring of rings) {
      ring.velocity = (ring.velocity + drive * ring.speed) * 0.88;
      ring.angle += ring.velocity;
    }
    return sinceLoad <= LOAD.end || sinceScroll <= SCROLL.end || rings.some(r => Math.abs(r.velocity) > 0.001);
  }, () => {
    for (const { el, angle } of rings) el.style.transform = `rotate(${angle}deg)`;
  });

  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const moved = Math.abs(window.scrollY - lastY) > 1;
    lastY = window.scrollY;
    if (!moved) return;
    sinceScroll = 0;
    start();
  }, { passive: true });
}
