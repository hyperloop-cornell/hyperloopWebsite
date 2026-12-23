const LINKS = [
  ["/", "Home", "index.html"],
  ["/subteams.html", "Subteams"],
  ["/research.html", "Research & News"],
  ["/members.html", "Members"],
  ["/apply.html", "Apply"],
  ["/sponsors.html", "Sponsors"],
];

// Puts the gap in the nav's red edge where the last page left it, before first paint. site.js slides it from there.
const PLACE_GAP = `(function(){var h=document.getElementById("site-header"),l=h.querySelector('.hl-nav-link[aria-current]'),p;try{p=JSON.parse(sessionStorage.getItem("hl-nav-gap"))}catch(e){}if(l&&p&&p.w===innerWidth&&p.x>=0){h.classList.add("hl-nav-static");h.style.setProperty("--gap-x",p.x+"px");h.style.setProperty("--gap-half",p.half+"px")}})()`;

export default (_attrs, _slot, { page }) => {
  const links = cls => LINKS.map(([href, label, file = href.slice(1)]) =>
    `<a class="${cls}" href="${href}"${page.file === file ? ' aria-current="page"' : ""}>${label.replace("&", "&amp;")}</a>`).join("");

  return `
<header id="site-header" class="hl-nav">
  <div class="hl-nav-bar">
    <a class="hl-brand" href="/" aria-label="Cornell Hyperloop home">
      <x-img src="brand/logo.avif" alt="" sizes="75px" eager/>
      <span class="hl-brand-rule" aria-hidden="true"></span>
      <span class="hl-brand-words" aria-hidden="true"><span class="hl-brand-top">Cornell</span><span class="hl-brand-main">Hyperloop</span></span>
    </a>
    <div class="hl-nav-right">
      <nav class="hl-nav-links" aria-label="Main">${links("hl-nav-link")}</nav>
      <a href="/apply.html" class="btn btn-primary btn-sm"><span class="btn-label">Join Team</span></a>
    </div>
    <div class="hl-menu-wrap">
      <span class="hl-menu-rule" aria-hidden="true"></span>
      <button id="mobile-menu-btn" type="button" class="hl-menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu"><span aria-hidden="true"></span><span aria-hidden="true"></span></button>
    </div>
  </div>
  <div id="mobile-menu" class="hl-mobile-menu" hidden>
    <nav class="hl-mobile-links" aria-label="Main">${links("hl-mobile-link")}</nav>
    <div class="hl-mobile-cta"><a href="/apply.html" class="btn btn-primary btn-sm btn-block"><span class="btn-label">Join Team</span></a></div>
  </div>
</header>
<script>${PLACE_GAP}</script>`;
};
