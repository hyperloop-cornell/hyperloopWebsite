# Cornell Hyperloop Website

Static site for the Cornell Hyperloop project team, live at <https://www.cornellhyperloop.com>. Plain HTML, CSS and JavaScript with a small build script; no framework.

## Run it

Needs [Node](https://nodejs.org) 22 or newer.

```
npm install
npm run dev
```

Open <http://localhost:8000>. Saving a file rebuilds the site; refresh to see it. The first build takes a few minutes because it resizes every photo. After that only new photos are processed.

`npm run build` writes the finished site to `dist/`. Pushing to `main` builds and deploys it (`.github/workflows/deploy.yml`).

## Layout

```
src/
  pages/        One file per page, same names as the live URLs
  components/   Reusable HTML, used in pages as <x-name>
  styles/       site.css (every page) = base.css + components/; home, members and research add their own
  scripts/      site.js (every page); home, members and research add their own; sw.js is the service worker
  data/         members.json, the roster
public/         Images, video, fonts and papers the site uses
archive/        Originals and unused media. Kept for reference, never deployed
build/          Build script, image sizes, Tailwind theme
```

## Common changes

- **Add a member:** put their photo in `public/images/team/` (any size, JPG or PNG) and add them to `src/data/members.json` with `name`, `subteam`, `photo` (the filename, or `""` to show initials) and optionally `linkedin`. Leads also have a `role`. Member counts and roster sections update themselves.
- **Add a photo:** put it in the matching `public/images/` folder and use `<x-img src="photos/name.jpg" alt="…" sizes="…"/>`. The build makes the smaller versions; sizes and quality per folder are in `build/images.mjs`.
- **Add a page:** copy one in `src/pages/`, edit the title and description at the top, and add it to `public/sitemap.xml`. Nav links are in `src/components/nav.js`.
- **Add a newsletter or flyer:** put the image in `public/images/news/`, add an `<x-news-card>` in `src/pages/research.html`, and update the filter counts there.
- **Add an icon:** the icon font only contains the icons already in use. A new one needs a new subset of Material Symbols saved over `public/fonts/material-symbols.woff2`.
- **Colors and type sizes:** `build/tailwind.config.cjs`.
