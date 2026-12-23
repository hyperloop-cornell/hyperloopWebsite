// Sticky legend: jumps to a section and highlights the one in view.
const legend = document.getElementById("roster-legend");
const track = document.getElementById("roster-legend-track");
const topButton = document.getElementById("roster-legend-top");
const title = document.getElementById("roster-title");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const items = [...track.querySelectorAll("a.lg-item")].map(link => ({ link, target: document.getElementById(link.hash.slice(1)) }));

let active = null;
let lockedUntil = 0; // while a jump scrolls past other sections, keep its destination highlighted

const behavior = () => (reduceMotion.matches ? "auto" : "smooth");
const navHeight = () => document.querySelector(".hl-nav-bar").offsetHeight;

function updateFade() {
  const max = track.scrollWidth - track.clientWidth;
  track.classList.toggle("fade-l", track.scrollLeft > 2);
  track.classList.toggle("fade-r", track.scrollLeft < max - 2);
}

function setActive(item) {
  if (item === active) return;
  active?.link.removeAttribute("aria-current");
  active = item;
  if (!item) return;
  item.link.setAttribute("aria-current", "location");
  // Keep the highlighted entry visible when the strip scrolls sideways (narrow screens).
  const left = item.link.offsetLeft;
  const right = left + item.link.offsetWidth;
  if (left < track.scrollLeft + 24 || right > track.scrollLeft + track.clientWidth - 24) {
    track.scrollTo({ left: left - 32, behavior: behavior() });
  }
}

function spy() {
  const nav = navHeight();
  const { top, height } = legend.getBoundingClientRect();
  legend.classList.toggle("is-stuck", window.scrollY > 0 && top <= nav + 1); // also reveals the back-to-top button
  if (performance.now() < lockedUntil) return;
  const line = nav + height + 48;
  const atBottom = innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  setActive(atBottom ? items.at(-1) : items.findLast(item => item.target.getBoundingClientRect().top <= line) ?? null);
}

function jump(item, scroll) {
  setActive(item);
  lockedUntil = performance.now() + 1200;
  window.addEventListener("scrollend", () => { lockedUntil = 0; spy(); }, { once: true });
  scroll();
}

track.addEventListener("click", e => {
  const item = items.find(i => i.link === e.target.closest("a.lg-item"));
  if (!item) return;
  e.preventDefault();
  jump(item, () => item.target.scrollIntoView({ behavior: behavior(), block: "start" }));
  item.target.focus({ preventScroll: true });
  history.replaceState(null, "", item.link.hash);
});

topButton.addEventListener("click", () => {
  jump(null, () => window.scrollTo({ top: 0, behavior: behavior() }));
  title.focus({ preventScroll: true }); // the button hides at the top
  history.replaceState(null, "", location.pathname + location.search);
});
topButton.addEventListener("transitionend", e => { if (e.propertyName === "width") updateFade(); });

let queued = false;
const onScroll = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; spy(); });
};
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", () => { updateFade(); onScroll(); }, { passive: true });
track.addEventListener("scroll", updateFade, { passive: true });
document.fonts.ready.then(updateFade);
updateFade();
spy();
