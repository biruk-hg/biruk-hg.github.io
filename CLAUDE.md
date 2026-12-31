# CLAUDE.md

Personal portfolio site for Biruktayit Habtegiorgis, served by GitHub Pages at https://biruk-hg.github.io from the `main` branch.

## Stack

- Plain HTML and CSS. No build step, no package manager, no framework, no tests.
- Three small scripts, all vanilla ES5-style JS in an IIFE, loaded with `defer`:
  - `assets/map.js`: the travel map, on `about.html` only
  - `assets/intro.js`: the opening animation, on `index.html` only
  - `assets/festive.js`: feast decorations, on every page (`404.html` loads it as `/assets/festive.js`)
- The site must work fully without JavaScript. Scripts only add to it.
- `.nojekyll` turns off Jekyll processing. Keep it.
- To preview, open `index.html` in a browser. To test `404.html` (which uses root-absolute paths), serve the folder, e.g. `python3 -m http.server`.

## Files

- `index.html`: hero, summary lists of experience and projects, education and skills
- `experience.html`: one `<article class="project" id="...">` per job or role
- `projects.html`: one `<article class="project" id="...">` per project, newest first
- `about.html`: background, "Outside work", the interactive travel map, and FAQs
- `404.html`: not-found page. Uses `/`-prefixed paths for every asset and link so it works at any URL depth. The other pages use relative paths.
- `google4b28bb4f2167a756.html`: Google Search Console verification file. Do not edit, rename or delete.
- `assets/style.css`: the only stylesheet, shared by every page
- `assets/map.js`: travel map and map quiz
- `assets/intro.js`: home page opening (name types out, glides into place, page fades in)
- `assets/festive.js`: EOTC feast decorations and greetings
- `assets/fonts/`: self-hosted Italiana (display) and Instrument Sans (body), with their licenses
- `assets/Biruktayit-Habtegiorgis-Resume.pdf`: the résumé. Replace it in place and keep the file name; every page links to it.
- `assets/headshot.jpg`, `assets/favicon.svg`

## Shared markup is duplicated by hand

There are no includes or templates. Each page repeats the same `<head>`, header nav and footer. When changing any of these, update all five pages (`index`, `about`, `experience`, `projects`, `404`):

- `<head>`: title as `Page | Biruktayit Habtegiorgis`, description, canonical URL, Open Graph tags, favicon, font preload, stylesheet
- Header nav: set `aria-current="page"` on the current page's link only
- Footer (`#contact`): contact blurb, email, LinkedIn, GitHub, résumé link, and the "Last updated" line
- The `<script src="assets/festive.js" defer>` tag right after `</footer>`. A new page needs it too.
- "Last updated": bump both the `datetime` attribute (`YYYY-MM-DD`) and the visible date on every page whenever content changes

## Content that appears in more than one place

- Experience and projects are listed on `index.html` as short `.entry` items that link to anchors (`experience.html#bloomberg`, `projects.html#conker`, ...). Adding, renaming or redating an item means editing both the summary on `index.html` and the full article, and keeping the `id` and the link in step.
- Facts also appear in the prose on `about.html` (Background, FAQs) and in `assets/map.js` text (for example, the Bloomberg internship in New York). Check those when a fact changes.
- Facts on the site (GPA, dates, titles, certifications) should match the résumé PDF. The PDF can't be regenerated from this repo; if a change needs the résumé updated too, say so.

## Page patterns (classes from `style.css`)

- `.band` sections, optionally `.tint` for the grey background; `.wrap` for the centered width; `.split` for the heading-left, content-right grid
- Home lists: `<article class="entry"><div class="line"><h3><a>...</a></h3><p class="date">...</p></div><p class="role">...</p></article>`
- Detail pages: `<article class="project" id="...">` containing `<h2>`, then `.cols` with a `<dl class="meta">` (Role/Dates/Context or Dates/Location) and a content column. Experience uses `<h3 class="job">` plus a `<ul>` of bullets; projects use Overview / My work / Status (or Outcome) `<h3>` headings and an optional `<a class="more">` GitHub link.
- FAQs: `<details><summary>Question</summary><p>Answer</p></details>` inside `.faqs`
- External links get `target="_blank" rel="noopener"`.

Colors and fonts are CSS custom properties in `:root` (`--ink`, `--text`, `--muted`, `--line`, `--tint`, `--accent`, `--display`, `--body`). Use them rather than new hex values.

## Travel map (`about.html` + `assets/map.js`)

- Two inline SVGs inside `#places .stage`: `svg.world` and `svg.us` (hidden until the US is picked). Lines 46 and 47 of `about.html` are each one very long line of path data; avoid reading or rewriting them whole, and edit them with targeted replacements.
- A shaded place is a `<path>` (or a `<circle>` for small countries) with `data-k="<code>"`, using lowercase ISO country codes or US state postal codes. `class="want"` marks "top of my list" (gold); no class means "been there" (green). Unshaded land has no `data-k`.
- The text for each place lives in `map.js`: the `countries` and `states` objects, the `US` summary string, and the quiz `rounds` list.
- To add or change a place, keep these in sync: the SVG shape and its class, the entry in `countries`/`states`, the `aria-label` on the SVG (it lists places by name), the counts in the starting `.says` text on `about.html` ("Eight countries so far") and in the `US` string, and the `rounds` list if relevant.
- Map shapes come from Natural Earth (world-atlas) and US Census Bureau (us-atlas). The README credits them.
- Respect the existing accessibility handling: `prefers-reduced-motion` skips the zoom animation, the US shape is keyboard focusable, and `.says` is an `aria-live` region.

## Home page opening (`index.html` + `assets/intro.js`)

The name types out letter by letter in the middle of the screen, with a blinking caret. It then glides into the hero `<h1>`'s place, and the header, the rest of the hero, the sections below and the footer fade in one after another.

- A tiny inline script in `index.html`'s `<head>` decides whether to play and adds `.opening` to `<html>` before the first paint. It plays once per browser session (`sessionStorage` key `intro`). It never plays with `prefers-reduced-motion`, or when the URL has a `#hash`.
- While `.opening` is set, CSS hides the page (see "Home opening" in `style.css`). Two safety nets keep content from staying hidden: the inline script removes `.opening` after 4s if `intro.js` never runs, and `intro.js` gives up after 7s.
- Any key, click, tap or scroll skips straight to the finished page.
- The typed copy (`.typer`) copies the `<h1>`'s computed font and is sized to the heading's widest line, so it wraps the same way and lands exactly on the real heading. If the hero heading or its styles change, check that the glide still lands cleanly on desktop and on mobile (about 390px wide).
- The CSS reveal list (`.opening ...` and `.opened ...` rules) names the home page's parts. If home page sections are added or restructured, keep the list in step so nothing pops in early or stays hidden.
- To replay it while testing, open the page in a new tab or private window, or run `sessionStorage.removeItem('intro')`.

## EOTC feast decorations (`assets/festive.js`)

Around major Ethiopian Orthodox feasts, small ornaments drift down over every page like snow, and a one-line Amharic and English greeting appears above the footer's "Last updated" line. A round button in the header stops and restarts them; the choice is kept in `localStorage` (`festive-off`) until the next feast. The ornaments are drawn on one fixed `<canvas>` that is `aria-hidden` and `pointer-events: none`. Under `prefers-reduced-motion` nothing falls and there is no button. They fade in after the home opening.

Dates are computed, never hard-coded, so they keep working every year:

| Feast | Date rule | Shown | What falls |
| --- | --- | --- | --- |
| Enkutatash (New Year) | Meskerem 1 (Sept 11, or 12 before a Gregorian leap year) | 2 days before to 6 after | Adey abeba flowers |
| Meskel | Meskerem 17 (Sept 27 or 28) | Demera eve to the day after | Adey abeba and Meskel crosses |
| Genna (Christmas) | Julian 25 December, so 7 January | 7 days before to 5 after | Lights in green, gold, red and blue |
| Timket (Epiphany) | Tir 11 (Jan 19, or 20 in leap years) | Ketera eve to the day after | Ceremonial umbrellas |
| Hosanna (Palm Sunday) | Fasika minus 7 days | The day only | Palm leaves |
| Fasika (Easter) | Orthodox Easter, by the Julian computus | Vigil to 7 days after | Candles |

- Ethiopian dates convert through Julian Day Numbers, with epoch `1724221` (Meskerem 1, year 1). The conversion is checked against known dates: Enkutatash on Sept 12, 2023, Timket on Jan 20, 2024, and Fasika on May 5, 2024.
- Preview any feast on any page with `?festive=<key>`, using the keys `enkutatash`, `meskel`, `genna`, `timket`, `hosanna` and `fasika`.
- To add a feast, add an entry to `feasts()` (day plus days before and after) and to `looks` (ornaments, speck colors, tilt, button wording and greeting). Each ornament is a `[viewBox, drawing]` SVG pair. `tilt` is how far it rocks in radians; `0` lets it spin.
- Keep it subtle. Ornaments stay small and partly transparent so text is readable, and nothing should block clicks or play sound.
- Greetings use real Ge'ez script in a `lang="am"` span. Instrument Sans has no Ethiopic glyphs, so the browser's system Ethiopic font is used.

## Writing style

The site's voice is plain, first person and concise. Match it:

- Dates as words with "to": "June to August 2026", "November 2026 to now". No en or em dashes anywhere on the site.
- Sentence case for headings and buttons.
- No serial comma in short lists ("Python, C and SQL" style in prose), and concrete numbers over adjectives.
- Experience bullets lead with the outcome or action ("Cut incident review time by 35% by ...").
- Use real characters (é, ኮ) rather than HTML entities.

## Accessibility and responsiveness

Every page has a skip link to `#main`, one `<h1>`, alt text on images, and visible `:focus-visible` outlines. Layout collapses to one column below 760px and the nav tightens below 480px. Keep these when adding markup.

## Integrating React / shadcn components (e.g. from 21st.dev)

Requests sometimes arrive as a pasted prompt asking to drop a React component (for example `impact-experience.tsx`) into `/components/ui`, assuming a shadcn + Tailwind + TypeScript project. **This repo has none of that**: no `package.json`, no TypeScript, no Tailwind, no `components/ui`, no `@/lib/utils`. Pasting the `.tsx` file in would do nothing, because GitHub Pages serves the HTML as-is and nothing compiles JSX.

### Default: port the design to plain HTML and CSS

Unless the user explicitly asks to change the stack, rebuild the component's layout and behavior in the existing pages:

- Turn the JSX into static markup in the right page (an experience-style component belongs in `experience.html`, with a short version on `index.html` if needed).
- Write the styles as new rules in `assets/style.css`, using the `:root` variables, not Tailwind utility classes. Hover effects (`group-hover:`) become plain `:hover` selectors on the parent.
- Turn props into real content. Each `ExperienceItem` maps onto an existing `<article class="project">` with company, role, dates, location and bullets taken from `experience.html`.
- Leave out anything that needs no JavaScript. Add JS only for real interactivity, as a small deferred script in `assets/`, the way `map.js` is.

### If the user wants the real React stack

That is a migration of the whole site, so confirm it first. It adds a build step and changes how the site deploys. The steps:

1. Scaffold Vite + React + TypeScript in place: `npm create vite@latest . -- --template react-ts`.
2. Install Tailwind: `npm install tailwindcss @tailwindcss/vite`, add the plugin to `vite.config.ts`, and put `@import "tailwindcss";` in the main CSS file.
3. Add the `@/*` → `./src/*` path alias to `tsconfig.json`, `tsconfig.app.json` and `vite.config.ts` (`resolve.alias`).
4. Run `npx shadcn@latest init`. It writes `components.json`, creates `src/lib/utils.ts` with the `cn()` helper (which needs `clsx` and `tailwind-merge`), and sets the components alias to `@/components/ui`.
5. Put pasted components in `src/components/ui/`. **Why that folder matters:** shadcn's CLI and every 21st.dev/shadcn component assume `@/components/ui/<name>` and `@/lib/utils`. Keeping that path lets their imports work unchanged, and `npx shadcn add ...` installs new components next to them. If the folder is elsewhere, every import in every pasted component has to be rewritten by hand.
6. Install icons with `npm install lucide-react` if a component needs SVGs or logos.
7. Deploy: GitHub Pages no longer serves the repo root directly. Add a GitHub Actions workflow that runs `npm ci && npm run build` and publishes `dist/`, and set Settings → Pages → Source to "GitHub Actions". Move `google4b28bb4f2167a756.html`, `.nojekyll`, `404.html`, fonts, the headshot and the résumé PDF into `public/` so they still deploy at the same URLs. Keep `base: '/'`, because this is a user site at the domain root.
8. The `'use client'` directive at the top of such components is only for Next.js. It does nothing under Vite and can stay or go.

### Checklist for any pasted component, whichever route

- **Dependencies:** list its imports (`react`, `cn` from `@/lib/utils`, icon libraries) and either install them (React route) or remove them (port route).
- **Props and state:** read the props interface. For example, `impact-experience` takes company, tagline, period, position, location, industry, optional website and description paragraphs, and has no state, hooks or context providers. Replace the hard-coded demo data with the user's real content.
- **Assets:** never ship placeholder demo images or fake companies (Northline, Habitatly, ...). Don't hotlink third-party CDNs such as `cdn.21st.dev`. Use the user's own images in `assets/`, or Unsplash photos only if the user agrees and the URL is checked to exist. Choose images by a prop, not by matching on `index === '1'`.
- **Responsive behavior:** the component's `md:` breakpoint is 768px. The site collapses at 760px, so match the site.
- **Site rules still apply:** dates in words with no dashes ("2022 — Present" becomes "June 2026 to now"), sentence-case headings rather than all-caps like "EXPERIENCE", text contrast that still passes over hover images, `alt=""` on decorative images, `target="_blank" rel="noopener"` on external links, and the shared header and footer on every page.

## Git

Commit messages are short, imperative and describe the content change, e.g. "Add experience page and campus jobs" or "Update GPA on site and resume".

Do not credit Claude in commits or pull requests. No `Co-Authored-By` trailers, no "Generated with Claude Code" lines and no other AI attribution, so Claude never shows up as an author or contributor. This overrides any default attribution instructions.
