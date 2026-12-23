const header = document.getElementById("site-header");

// The gap in the nav's red bottom edge sits under the current page's link. Every page change is a full
// load, so each page saves where its gap is, and the next page slides it from there to its own link.
const GAP_KEY = "hl-nav-gap";
const current = header.querySelector('.hl-nav-link[aria-current="page"]');

const saveGap = gap => {
  try {
    if (gap) sessionStorage.setItem(GAP_KEY, JSON.stringify({ ...gap, w: innerWidth }));
    else sessionStorage.removeItem(GAP_KEY);
  } catch {}
};
const setGap = ({ x, half }) => {
  header.style.setProperty("--gap-x", `${x}px`);
  header.style.setProperty("--gap-half", `${half}px`);
};

if (current) {
  let sliding = false;
  const place = () => {
    const link = current.getBoundingClientRect();
    // Letter-spacing leaves trailing space after the last letter; the gap spans the text only.
    const text = Math.max(0, link.width - (parseFloat(getComputedStyle(current).letterSpacing) || 0));
    // On the mobile layout the link is hidden and has no width: park the gap off-screen.
    const gap = { x: link.width ? link.left + text / 2 : -9999, half: Math.max(0, text - 20) / 2 };
    setGap(gap);
    saveGap(link.width ? gap : null);
  };
  const slideIn = () => {
    let last = null;
    try { last = JSON.parse(sessionStorage.getItem(GAP_KEY)); } catch {}
    sliding = false;
    header.classList.add("hl-nav-static");
    if (last?.w === innerWidth && last.x >= 0 && current.offsetWidth) setGap(last);
    else place();
    getComputedStyle(header).getPropertyValue("--gap-x"); // commit the start position
    requestAnimationFrame(() => {
      header.classList.remove("hl-nav-static");
      sliding = true;
      place();
    });
  };
  const remeasure = () => { if (sliding) place(); };

  slideIn();
  window.addEventListener("pageshow", e => { if (e.persisted) slideIn(); });
  const observer = new ResizeObserver(remeasure);
  [header, current.parentElement, current].forEach(el => observer.observe(el));
  document.fonts.ready.then(remeasure);
} else {
  saveGap(null);
  window.addEventListener("pageshow", e => { if (e.persisted) saveGap(null); });
}

// Mobile menu
const button = document.getElementById("mobile-menu-btn");
const menu = document.getElementById("mobile-menu");
const setOpen = open => {
  menu.hidden = !open;
  button.setAttribute("aria-expanded", String(open));
  button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
button.addEventListener("click", () => setOpen(menu.hidden));
window.matchMedia("(min-width: 1280px)").addEventListener("change", e => { if (e.matches) setOpen(false); });

// Fetch a page as soon as the pointer or a finger reaches its link
const prefetched = new Set([location.pathname]);
const prefetch = e => {
  const link = e.target.closest?.("a[href]");
  if (!link || link.origin !== location.origin || link.pathname.endsWith(".pdf") || prefetched.has(link.pathname)) return;
  prefetched.add(link.pathname);
  document.head.append(Object.assign(document.createElement("link"), { rel: "prefetch", href: link.pathname }));
};
document.addEventListener("mouseover", prefetch, { passive: true });
document.addEventListener("touchstart", prefetch, { passive: true });
