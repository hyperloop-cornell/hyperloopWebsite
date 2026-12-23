const SITE = "https://www.cornellhyperloop.com";
const CSP = [
  "default-src 'self'", "base-uri 'self'", "form-action 'self'", "img-src 'self' data: https:", "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'", "script-src 'self' 'unsafe-inline'", "connect-src 'self'",
  "frame-src https://www.youtube.com", "worker-src 'self'", "object-src 'none'",
].join("; ");

// Front matter: title, description, robots, assets (page CSS/JS name), smooth (smooth in-page scrolling)
export default (_attrs, _slot, { page }) => {
  const url = `${SITE}/${page.file === "index.html" ? "" : page.file}`;
  return `<!DOCTYPE html>
<html class="dark${page.smooth ? " scroll-smooth" : ""}" lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${page.title}</title>
<meta name="description" content="${page.description}"/>
<meta name="robots" content="${page.robots ?? "index,follow"}"/>
<link rel="canonical" href="${url}"/>
<meta http-equiv="Content-Security-Policy" content="${CSP}"/>
<link rel="stylesheet" href="/css/site.css"/>
${page.assets ? `<link rel="stylesheet" href="/css/${page.assets}.css"/>` : ""}
{{preloads}}
<script src="/js/site.js" defer></script>
${page.assets ? `<script src="/js/${page.assets}.js" defer></script>` : ""}
${page.head}
<meta property="og:title" content="${page.title}"/>
<meta property="og:description" content="${page.description}"/>
<meta property="og:type" content="website"/>
<meta property="og:url" content="${url}"/>
<meta property="og:image" content="${SITE}/images/share.jpg"/>
<meta property="og:image:width" content="1068"/>
<meta property="og:image:height" content="560"/>
<meta property="og:image:alt" content="Cornell Hyperloop team at competition"/>
<meta property="og:site_name" content="Cornell Hyperloop"/>
<meta name="twitter:card" content="summary_large_image"/>
<link rel="icon" href="/favicon.png" type="image/png" sizes="96x96"/>
<link rel="apple-touch-icon" href="/apple-touch-icon.png"/>
</head>
<body class="bg-background text-on-background font-body-md text-body-md selection:bg-primary-container selection:text-on-primary-container">
<x-nav/>
${page.body}
<x-footer/>
</body>
</html>`;
};
