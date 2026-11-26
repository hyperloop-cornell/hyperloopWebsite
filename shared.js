const NAV_LINKS = [
  { href: "index.html", label: "Home" },
  { href: "subteams.html", label: "Subteams" },
  { href: "research.html", label: "Research & News" },
  { href: "members.html", label: "Members" },
  { href: "apply.html", label: "Apply" },
  { href: "sponsors.html", label: "Sponsors" },
];

// Derive the site root from wherever shared.js lives — works locally and on any GitHub Pages path.
const ROOT = (() => {
  const src = document.currentScript?.src ||
    [...document.querySelectorAll('script[src]')].find(s => s.src.includes('shared.js'))?.src;
  if (!src) return '/';
  return src.split(/[?#]/)[0].replace(/shared\.js$/, '');
})();

function currentPage() {
  return location.pathname.split("/").pop() || "index.html";
}

const ARROW_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>';

function renderNav() {
  const links = NAV_LINKS.map(({ href, label }) => {
    const current = currentPage() === href ? ' aria-current="page"' : "";
    return `<a class="hl-nav-link" href="${ROOT}${href}"${current}>${label}</a>`;
  }).join("");

  const mobileLinks = NAV_LINKS.map(({ href, label }) => {
    const current = currentPage() === href ? ' aria-current="page"' : "";
    return `<a class="hl-mobile-link" href="${ROOT}${href}"${current}>${label}</a>`;
  }).join("");

  return `
<header id="site-header" class="hl-nav">
  <div class="hl-nav-bar">
    <a class="hl-brand" href="${ROOT}index.html" aria-label="Cornell Hyperloop home">
      <img src="${ROOT}res/logonobg.avif" alt=""/>
      <span class="hl-brand-rule" aria-hidden="true"></span>
      <span class="hl-brand-words" aria-hidden="true"><span class="hl-brand-top">Cornell</span><span class="hl-brand-main">Hyperloop</span></span>
    </a>
    <div class="hl-nav-right">
      <nav class="hl-nav-links" aria-label="Main">${links}</nav>
      <a href="${ROOT}apply.html" class="btn btn-primary btn-sm"><span class="btn-label">Join Team</span></a>
    </div>
    <div class="hl-menu-wrap">
      <span class="hl-menu-rule" aria-hidden="true"></span>
      <button id="mobile-menu-btn" type="button" class="hl-menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu"><span aria-hidden="true"></span><span aria-hidden="true"></span></button>
    </div>
  </div>
  <div id="mobile-menu" class="hl-mobile-menu" hidden>
    <nav class="hl-mobile-links" aria-label="Main">${mobileLinks}</nav>
    <div class="hl-mobile-cta">
      <a href="${ROOT}apply.html" class="btn btn-primary btn-sm btn-block"><span class="btn-label">Join Team</span></a>
    </div>
  </div>
</header>`;
}

// Fill each <span class="link-arrow"> with the one-stroke arrow (line, ripple, barb).
const WAVE_PATH = "M0 10" + Array.from({ length: 22 }, (_, i) => ` Q${i * 6 + 3} ${i % 2 ? 15 : 5} ${i * 6 + 6} 10`).join("");
function decorateLinkArrows(root = document) {
  root.querySelectorAll(".link-arrow:empty").forEach(el => {
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<span class="la-track"><span class="la-flat"></span><span class="la-ends"></span><span class="la-wave"><svg width="144" height="16" viewBox="0 0 144 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="${WAVE_PATH}"/></svg></span></span><svg class="la-barb" width="1" height="16" viewBox="0 0 1 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"><path d="M0 10L-6 4"/></svg>`;
  });
}

function renderFooter() {
  return `
<footer class="bg-surface-container-lowest text-primary font-body-md text-body-md border-t border-outline-variant">
  <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter px-margin py-12 max-w-container-max mx-auto items-center">
    <div class="flex flex-col gap-2">
      <span class="text-on-surface font-bold uppercase tracking-widest text-lg">CORNELL HYPERLOOP</span>
      <span class="text-on-surface-variant text-sm">© 2025 Cornell Hyperloop ECC</span>
      <span class="text-on-surface-variant text-xs mt-1 max-w-xs leading-relaxed" style="opacity:0.65">This organization is a registered student organization of Cornell University.</span>
    </div>
    <div class="flex flex-col md:flex-row gap-4 md:justify-center">
      <a class="text-on-surface-variant hover:text-primary transition-colors uppercase font-label-caps text-xs tracking-wider" href="#">Upson Hall, Ithaca, NY</a>
      <a class="text-on-surface-variant hover:text-primary transition-colors uppercase font-label-caps text-xs tracking-wider" href="mailto:cornellhyperloop@gmail.com">Contact</a>
      <a class="text-on-surface-variant hover:text-primary transition-colors uppercase font-label-caps text-xs tracking-wider" href="https://hr.cornell.edu/about/workplace-rights/equal-education-and-employment" target="_blank" rel="noopener noreferrer">Equal Education & Employment</a>
    </div>
    <div class="flex justify-end gap-4 text-on-surface-variant">
      <a class="hover:text-primary transition-colors" href="https://github.com/WesP10/hyperloopWebsite" target="_blank" rel="noopener noreferrer" aria-label="GitHub repository">
        <svg viewBox="0 0 24 24" aria-hidden="true" class="h-6 w-6 fill-current" focusable="false">
          <path d="M12 .297C5.385.297 0 5.683 0 12.297c0 5.288 3.438 9.772 8.205 11.354.6.111.82-.261.82-.577v-2.234c-3.338.726-4.033-1.415-4.033-1.415-.546-1.387-1.333-1.756-1.333-1.756-1.09-.746.083-.73.083-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.835 2.809 1.305 3.495.998.107-.775.42-1.305.764-1.605-2.665-.303-5.466-1.334-5.466-5.93 0-1.311.469-2.383 1.236-3.222-.124-.303-.536-1.523.117-3.176 0 0 1.008-.322 3.301 1.23a11.47 11.47 0 0 1 6.003 0c2.293-1.552 3.3-1.23 3.3-1.23.654 1.653.242 2.873.118 3.176.768.839 1.235 1.911 1.235 3.222 0 4.608-2.804 5.624-5.475 5.92.43.37.814 1.102.814 2.222v3.293c0 .319.218.694.825.576C20.565 22.066 24 17.583 24 12.297 24 5.683 18.615.297 12 .297z"/>
        </svg>
      </a>
      <a class="hover:text-primary transition-colors" href="mailto:cornellhyperloop@gmail.com" aria-label="Email us"><span class="material-symbols-outlined">mail</span></a>
    </div>
  </div>
</footer>`;
}

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.style.overflowX = "clip";
  document.body.style.overflowX = "clip";

  const navPlaceholder = document.getElementById("nav-placeholder");

  function updateHeaderOffset() {
    const main = document.querySelector("main");
    if (!navPlaceholder || !main) return;
    main.style.paddingTop = navPlaceholder.offsetHeight + "px";
  }

  if (navPlaceholder) {
    navPlaceholder.innerHTML = renderNav();
    navPlaceholder.style.display = "block";
    navPlaceholder.style.right = "0";
    navPlaceholder.style.top = "0";
    navPlaceholder.style.position = "fixed";
    const footerPlaceholder = document.getElementById("footer-placeholder");
    navPlaceholder.style.left = "0";
    if (footerPlaceholder) {
      footerPlaceholder.innerHTML = renderFooter();
    }
    navPlaceholder.style.zIndex = "50";

    updateHeaderOffset();
    window.addEventListener("resize", updateHeaderOffset, { passive: true });

  }

  decorateLinkArrows();

  // The gap in the nav's red bottom edge sits under the current page's link.
  // Page changes are full loads (or bfcache restores), so each page records its gap in
  // sessionStorage and the next page's gap slides from there to its own tab.
  // It is recorded whenever the gap is placed, not at pagehide: on back/forward the restored
  // page can show before the page being left has run its pagehide.
  const GAP_KEY = "hl-nav-gap";
  const header = document.getElementById("site-header");
  const activeLink = header?.querySelector('.hl-nav-link[aria-current="page"]');
  const recordGap = (x, half) => {
    try {
      if (x >= 0) sessionStorage.setItem(GAP_KEY, JSON.stringify({ x, half, w: window.innerWidth }));
      else sessionStorage.removeItem(GAP_KEY);
    } catch {}
  };
  if (header && !activeLink) { // e.g. subteam detail pages: nothing for the next page to slide from
    recordGap(-1);
    window.addEventListener("pageshow", e => { if (e.persisted) recordGap(-1); });
  }
  if (header && activeLink) {
    const setGap = (x, half) => {
      header.style.setProperty("--gap-x", x + "px");
      header.style.setProperty("--gap-half", half + "px");
    };
    const placeGap = () => {
      const link = activeLink.getBoundingClientRect();
      // The gap spans the label text. Letter-spacing leaves trailing space after the last letter; drop it.
      const trailing = parseFloat(getComputedStyle(activeLink).letterSpacing) || 0;
      const textWidth = Math.max(0, link.width - trailing);
      // Hidden links (mobile layout) have no width: park the gap off-screen.
      const x = link.width ? link.left + textWidth / 2 - header.getBoundingClientRect().left : -9999;
      const half = Math.max(0, textWidth - 20) / 2;
      setGap(x, half);
      recordGap(x, half);
    };

    // Start where the previous page's gap was (same window width only), with no transition,
    // then let the transition carry it to this page's tab.
    // Until the slide starts, re-measures are ignored. With fonts and images cached, fonts.ready
    // and load can fire before the first frame; placing the gap then, while transitions are
    // off, would jump it to the end and skip the slide.
    let sliding = false;
    const slideIn = () => {
      let prev = null;
      try { prev = JSON.parse(sessionStorage.getItem(GAP_KEY)); } catch {}
      sliding = false;
      header.classList.add("hl-nav-static");
      if (prev && prev.w === window.innerWidth && prev.x >= 0 && activeLink.offsetWidth) setGap(prev.x, prev.half);
      else placeGap();
      getComputedStyle(header).getPropertyValue("--gap-x"); // commit the start value
      requestAnimationFrame(() => {
        header.classList.remove("hl-nav-static");
        sliding = true;
        placeGap();
      });
    };
    const remeasure = () => { if (sliding) placeGap(); };
    slideIn();
    // Back/forward restores the page from the bfcache without re-running this script: slide again.
    window.addEventListener("pageshow", e => { if (e.persisted) slideIn(); });
    // Re-measure whenever the header, the link row or the active link changes size
    // (window resize, or Space Grotesk swapping in after the first measurement).
    const ro = new ResizeObserver(remeasure);
    [header, activeLink.parentElement, activeLink].forEach(el => ro.observe(el));
    document.fonts?.ready.then(remeasure);
    window.addEventListener("load", remeasure);
  }

  const btn = document.getElementById("mobile-menu-btn");
  const menu = document.getElementById("mobile-menu");
  if (btn && menu) {
    const setOpen = open => {
      menu.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    btn.addEventListener("click", () => setOpen(menu.hidden));
    window.addEventListener("resize", () => { if (window.innerWidth >= 1280 && !menu.hidden) setOpen(false); }, { passive: true });
  }

  const prefetched = new Set();
  if (!navPlaceholder) return;

  navPlaceholder.addEventListener("mouseover", e => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href || href.startsWith("#") || prefetched.has(href)) return;
    prefetched.add(href);
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = href;
    document.head.appendChild(link);
  });
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register(ROOT + "sw.js", { scope: ROOT })
    .then(reg => {
      window.addEventListener("load", () => {
        const sw = reg.active || reg.installing || reg.waiting;
        if (sw) sw.postMessage("prefetch");
        else reg.addEventListener("updatefound", () => {
          reg.installing.addEventListener("statechange", function() {
            if (this.state === "activated") this.postMessage("prefetch");
          });
        });
      });
    });
}
