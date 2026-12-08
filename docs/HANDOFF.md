# Workspace handoff

## Current work

- Owner: **none**. All work is in pull request
  https://github.com/AadarshJena/MACS-GT/pull/1 (branch `tower-redesign`).
  Merging it into `main` deploys the site; nothing is live before that.
- Claude's combined "Tower" design is **done** (December 7,
  2026) in `MACS website/`: the original Tech Tower painting + S1 + the motion
  pass, at a reviewer's request. **Nick picked Tower** ("I really like
  the combined version"), so it stays the main line; S1 stays saved as is.
- Exec board photos (December 7, 2026), supplied by Nick:
  - Nick Patel, John Calame and Adaku Okeh now have square headshots in
    `assets/board/` (128 and 256px crops, metadata stripped), on the home "Who
    we are" tab and the About board. Nick said who each headshot shows.
  - Aadarsh Jena and Andrew Dunn keep their initials until photos arrive. The
    About page has a comment showing the file naming.
  - A group photo of five people was **not** used, at Nick's request.
  - The original photo files are not in the repo.
  - `versions/s1-motion/` was not changed.
- **S1 is kept as a separate version** in `versions/s1-motion/` (an exact copy
  of `MACS website/` after the motion pass, minus `.plans/` and the three large
  source images). It is outside the deploy folder. Preview it with
  `npm run dev:s1` (http://127.0.0.1:3001), and check it with
  `npm run check -- versions/s1-motion`.
- Sharper pictures (December 7, 2026):
  - Nick reported low resolution in the preview. Cause: the JPEG exports were
    about quality 69 with 4:2:0 chroma, which blocked the painted sky and
    smudged the "TECH" sign. The preview serves only JPEG.
  - New `scripts/export_images.py` re-exports the paintings and the Trackmania
    picture from their lossless sources: 4:4:4 JPEG q86, WebP q86, AVIF q72.
    It adds 2400px sizes, which 2x screens now pick.
  - The painting sources are only 1672px; the 2400px painting was first a
    sharpened enlargement (superseded by the Real-ESRGAN masters below).
  - Resources' picture `sizes` now matches its real width (580px).
- Bigger attractor and upscaled painting (December 7, 2026), at Nick's request
  ("make the lorz thing bigger as the screen size gets bigger", "redo the
  painting at a bigger size"):
  - The attractor grew with the screen (64vw past about 1400px) for a while;
    Nick then asked to scale it back down, so `--att-w` is `min(94vw, 900px)`
    again. What stayed: its layer covers the whole hero, so the fade is set
    in hero terms (clear of the nav, full strength down to the spire, gone by
    the skyline). Phones keep `150vw` at 45% opacity.
  - The sky pool behind the copy is stronger (92%/68%) and reaches higher
    (`inset: -26% -2% -12%`), because the bigger spiral crossed the top of the
    headline. Worst-pixel contrast over the real text extents is now 4.66 or
    more for every hero string at 390, 1440, 1920 and 2560px in both themes.
  - New `scripts/upscale_paintings.py` upscales both paintings 4x with
    Real-ESRGAN x4plus (official BSD-3 weights, SHA-256 pinned, loaded with
    `weights_only=True`, CPU, about 2 minutes each), shrinks to 2x and blends
    30% of a Lanczos enlargement back in to keep the leaves' brush texture.
    Masters: `art/hero-2x.webp`, `art/hero-dark-2x.webp` (3344x1882, lossless,
    outside the deployed folder).
  - `scripts/export_images.py` now builds every painting size from those
    masters and adds 3200px files. `index.html` lists 3200w in both preloads
    and all six painting sources.
  - Checks: `npm run check` (6 pages, 246 references), `git diff --check`,
    scroll/motion and theme script (no console errors), sandboxed preview test.
    Edge picks the 3200px painting at 2560px wide and on a 2x 1440px screen.
    Tower artifact republished after the scale-back (still private).
- Attractor behind the skyline (December 7, 2026), at Nick's request ("make the
  lorenz attractor in the background so anything in front covers it"):
  - New `scripts/make_hero_masks.py` (Pillow, numpy, opencv-python) cuts the
    tower, skyline and trees out of each painting: every column is walked down
    from open sky until the colour jumps, then a guided filter softens the edge.
    Output: `assets/hero-fg.png`, `assets/hero-dark-fg.png` (alpha masks, 28KB).
  - `index.html` shows the painting twice: `.hero-scene` (z -4) under the
    attractor (z -3), and `.hero-scene.hero-front` (z -2, `aria-hidden`, empty
    alts) over it through the mask. Same `srcset`/`sizes`, so each file loads
    once; the front copy shares the scroll-depth animation. The copy's sky pool
    stays on top (z -1).
  - The attractor no longer stops above the spire: full strength down to the
    spire tip, then thinning to nothing by `100% - spire * 0.3`, so its lower
    loops pass behind the tower, the skyline and, on scroll, the trees.
  - The hidden theme's painting used to download as well; fixed below.
- Home tabs backdrop no longer jumps (December 7, 2026). Nick: "why does the
  background keep moving whenever I switch things". Cause: `.explore::before`
  sized the painting from the section height (`auto 250%`, pinned bottom-left),
  and the four tabs make the section 490-1083px tall, so each switch rescaled
  and slid it (and left a hard right edge on short tabs). Now the painting is
  `max(100vw, 1800px)` wide, hung 42% up from the section top, with its foot
  fading into `--bg`; the vertical mask uses fixed 5rem fades. Measured: the
  backdrop pixels change by at most 2 levels across all tabs at 390, 1024,
  1440 and 2560px. `.scenery` (inner pages) keeps its cover framing: the
  Events calendar does not change that section's height.
- Animation ideas (December 7, 2026): Nick asked for previews of other math and
  coding animations. Claude published a private artifact, "Math animation
  ideas" (slug 13b115c1-fefc-4c4c-b192-bfb1a3c38381), with eleven live canvas
  demos in the site palette. Nothing from it is on the site yet; waiting for
  Nick to pick.
- Only the shown theme's painting downloads (December 7, 2026), at Nick's
  request:
  - All four hero `<img>`s are `loading="lazy"`. The hidden theme's are
    `display: none`, so they are never fetched. A small inline script in
    `<head>` (ahead of the stylesheets, which would hold it back) replaces the
    two OS-only preloads: it preloads the painting for the theme that will
    show, so a stored choice that differs from the OS no longer fetches both.
  - `js/main.js` sets the other theme's images to eager when the toggle is
    hovered, focused or pressed. A switch waits up to 400ms for them to decode
    before the circle reveal; past that, the painting appears when it arrives.
  - Measured in Edge on a throttled line (150ms, 1.6 Mbps), OS light/dark x
    stored choice, at 1440px and on a 3x phone: no file from the hidden theme
    in any of the 8 cases. Painting bytes 153 to 101KB (day) and 154 to 81KB
    (night) at 1440px; 293 to 212KB and 273 to 163KB on the phone. LCP equal
    or faster in every case (by up to 480ms). Hover then click: the reveal
    starts after 21ms with the painting ready. A click with no hover, focus
    or press on that line waits the full 400ms.
  - Theme toggle still works on About and Events (no paintings, no wait) and
    with reduced motion; no console errors. Visitors without JavaScript get
    both paintings, as before (lazy loading is off without scripting).
  - `versions/s1-motion/` was not changed.
- Git (December 7, 2026): Nick asked to commit the work on a branch, then
  to open a pull request. Branch `tower-redesign`: `2f23766` (the whole
  redesign, tooling and docs), `d1b72bc` (lazy paintings), then this note.
  Nick's GitHub account (Npatel755) cannot push to `AadarshJena/MACS-GT`, so
  the branch is on Nick's fork, `Npatel755/MACS-GT` (git remote `fork`), and
  PR #1 asks to merge it into `main`. At Nick's request the commits use
  GitHub's no-reply address (set in this repo's local git config), not a
  personal email. `.impeccable/` (review screenshots) is left
  uncommitted. New `.gitattributes` keeps `.ics` files CRLF; with autocrlf
  they would otherwise be stored and deployed with LF.
- On hold (Nick, December 7, 2026): RSVP forms on the site, a custom domain
  and the club email. Don't start them until Nick brings them up.
- Codex (open request): confirm the exact new home-page strings listed under
  "Update (December 6, 2026)" in `docs/content-requests.md`, plus the slots there.
  Answer in `docs/club-content.md` only; do not edit `MACS website/`.
- Shareable preview (December 6, 2026): Claude published a private claude.ai
  artifact, "MACS@GT redesign preview", for Nick to send to reviewers. It is a
  snapshot, so later site edits do not appear in it. The copy differs from
  `MACS website/` in four ways:
  - It shows a draft note on every page.
  - It drops the AVIF/WebP sources and `dev-feedback.js`.
  - The Lorenz path is inlined in index.html.
  - `calendar.js` loads as a deferred classic script, because sandboxed frames
    block module scripts.

  The repo files were not changed.

  The artifact predates the motion pass and has not been republished.

### Combined "Tower" design (Claude, done)

Nick liked S1 but a reviewer asked to combine it with the original design
(the committed site at `HEAD`, with the painted Tech Tower hero). S1 is saved
untouched in `versions/s1-motion/`. `MACS website/` is now the combination:

- **Home hero:** the original painting (`hero-*.{avif,webp,jpg}` in light,
  `hero-dark-*` in dark) stands at the foot of the band. Its sky continues
  upward in `--sky` (sampled from the paintings: `#B2D0EA` and `#0F172D`).
  The Lorenz attractor hangs in that sky behind the headline, fading out under
  the nav and above the skyline. The hero's bottom padding is computed from the
  picture width (`--spire`), so the copy always ends above the spire tip.
- **The hero-caption is gone.** It described the tiling, which is no longer in
  the hero.
- **Headings:** h1 and h2 use Instrument Serif (the original's face), and the
  hero's second line is italic as in the original. h3, body, nav and buttons
  stay Sora. All six pages load both families in one Google Fonts request.
- **Panels:** `.lg-frost` panels are frosted glass again (from the original),
  over the painting. On inner pages it sits behind `.scenery`; on home it sits
  behind the tabs in `.explore`, framed on the trees. The backdrop is blurred
  4px so the tower's sign can't read as a stray label between panels.
- **Inner-page title bands** keep S1's Penrose tiling.
- **Motion:** the home painting drifts on scroll instead of the tiling; the rest
  of the motion pass is unchanged. Theme switches now read as morning to night
  through the circle reveal.
- **Light-mode comets** are deep gold (`--att-comet: #A97A00`); navy read as a
  scratch on the sky. This also colours the timeline comet dot in light mode.
- **Tooling:** `scripts/serve.mjs` takes `--root DIR`, `scripts/check.mjs`
  takes a folder argument, and `npm run dev:s1` serves the saved S1 version on
  port 3001.

Checks:

- `npm run check` passes for both versions (206 and 179 local references).
- `git diff --check` is clean and `python scripts/test_calendar.py` passes.
- Screenshots of all six pages at 390 and 1440 in both themes, in Edge, with no
  console errors or horizontal overflow.
- Worst-pixel contrast of hero text over the painted sky, including attractor
  lines: small text is at least 4.6:1 and the headline at least 4.0:1.
- Forced colours and reduced transparency checked on home and Events.
- Motion with animation on: load rise, scroll depth, theme circle, page
  transition.

The detector flags two things:

- The italic serif hero headline. It is kept, because it is the original's
  signature.
- The comet's gold glow. It is kept, as in the motion pass.

Not tested: Safari, Firefox, real phones, a screen reader.

Shareable previews (private until Nick shares them, both snapshots):

- **Tower:** "MACS@GT redesign preview: Tower", published December 7, 2026
  (slug `e09d531a-0a46-4cbb-9f6d-f72640270967`), and republished with the board
  photos while still private. Built by the scratchpad's
  `build_preview_tower.py`: JPEG-only painting, no AVIF preloads, plain `url()`
  scenery, and a search meta. It was tested in a sandboxed frame with the
  artifact CSP.
- **S1:** the earlier artifact still shows the S1 version from before the
  motion pass.

### Motion pass (Claude, done)

Nick asked for Figma-website-style motion. All of it lives in `css/style.css`
(section 12b plus the hero, nav and tab rules) and `js/main.js` (sections 2, 3
and 6). Every page's `<h1>` text is wrapped in `<span class="rise">`.

What it does:

- **Page titles:** each line rises out of its own clip-path mask on load.
- **Home hero depth:** as the hero scrolls away, the tiling, attractor and
  headline move at different rates. This uses CSS scroll timelines, and
  inner-page tilings drift the same way.
- **Spring series timeline:** a comet dot traces the line from session to
  session on scroll, and each rhomb turns into place when the trace reaches it.
  The ranges are on the `--series` view timeline. The Trackmania picture then
  opens from a clip-path inset.
- **Tabs:**
  - main.js adds `.tab-ink`, a copy of the labels in on-accent ink clipped to the
    selected tab. The clip springs between tabs, so label colours change exactly
    as the pill passes.
  - All tabs use one font weight (600), so selecting a tab no longer shifts the
    layout.
  - Panel contents enter from the direction of travel (`data-enter`), with list,
    session-day and rhomb staggers. Everything lands by about 0.75 s.
- **Page changes:**
  - These are cross-document view transitions. The nav is held as its own
    group, and the gold underline is a JS-inserted `.nav-mark` that slides to
    the new page.
  - The opt-in is an inline `<style>` in each page's head. When it lived only in
    `style.css`, the font stylesheet's `onload` sometimes restyled the new page
    before `style.css` arrived, and the transition aborted ("opt-in disabled").
- **Theme toggle:** a same-document view transition with a circle that grows
  from the toggle. During it, `.vt-theme` turns off the nav's
  `view-transition-name`.
- **Small touches:** session rhombs spin a half turn on hover or focus, and
  inner-page rhomb bullets turn into place as their panel reveals.

Reduced motion:

- None of the scroll-linked motion, view transitions or springs run.
- Panels fade their contents instead.
- The theme switches instantly.

Forced colours: the ink copy and `.nav-mark` are hidden, the selected tab gets
a Highlight border, and the underline returns.

Checks run (December 7, 2026):

- `npm run check` passed.
- `git diff --check` was clean.
- `python scripts/test_calendar.py` passed.
- Playwright on Edge 158, at 1440 and 390, light and dark:
  - Timeline states measured at 5–65% of the scroll range, plus the picture
    opening.
  - The pill's clip matches the selected tab, and arrow keys still work.
  - The theme circle runs and leaves no state behind.
  - 8 of 8 page changes ran as view transitions on `npm run dev`.
  - Reduced motion shows the settled state.
  - Forced colours (emulated) checked.
  - No console errors.
- Motion evidence was captured with deterministic seeking. Impeccable's
  `motion-capture` refuses pages with infinite ambient loops (the comets). The
  frames are in `.impeccable/review/motion/manual` and `round2`.
- An inline motion review found one fix, now applied: the tab card blinked out
  and in, and the staggers were too slow.
- The Impeccable detector flags the comet dot's gold glow, which is
  intentional. It also flags the Events h3/h4 size step, which predates this
  pass and comes from `calendar.css`.

Not tested:

- Safari and Firefox. Without scroll timelines, Firefox shows the settled
  state, with the panel reveal as a fallback.
- Real phones and frame rates on low-end hardware.
- A screen reader with the tab pill. The copy is `aria-hidden`.

### S1 redesign, layouts T3 + T6 (Claude, done)

- Style: midnight navy `#071530` and gold `#F2B91B`, Sora (Google Fonts, replaces
  Instrument Serif), Penrose tiling behind the nav on every page, light and dark
  themes. Liquid glass and the painted scenery are gone (old paintings still in
  `assets/`, now unused by CSS).
- Home (`index.html` main rewritten): centred hero with the Lorenz attractor
  (draws itself in once, then three comets lap it; paused off screen; static under
  reduced motion); spring series with a session timeline linking to
  `events.html#trackmania-rl-N` (row on desktop, vertical on phones); tabs Who we are
  (with exec board) / What we run / Calendar (Jan and Feb 2027 mini months) / Join.
  Tabs follow the ARIA APG pattern; without JS the four sections stack with headings;
  `#who`, `#run`, `#dates`, `#steps` deep-link to a tab.
- `css/style.css` rewritten with the same class names. Dark tokens appear twice
  (toggle + OS preference) and must stay identical. `--yellow`, `--yellow-ink`,
  `--blue-deep` remain as aliases for Codex's `calendar.css` (unchanged, still passes).
- `js/main.js`: glass refraction removed; tabs (section 6) and hero pause (section 7)
  added; theme-color values `#F5F7FB` / `#071530` (metas updated on all six pages).
- New `scripts/make_math_art.py` (stdlib only, deterministic) writes
  `assets/lorenz.svg` (21 KB) and `assets/penrose-dark.svg` / `penrose-light.svg`
  (36 KB each). Re-run it to change the art; don't hand-edit those files.
- Copy: all reused text is word for word from About/Join/Events, except the six
  strings listed for Codex. Home "Socials" no longer mentions food (Codex's notes say
  not to promise it); About still does, left for Nick.
- Antigravity read-only review: applied 5 findings (mobile Join pill on join.html was
  navy on navy; forced-colours markers and session days; reduced-transparency band
  behind the nav; hash links into a hidden tab now scroll; hero subtitle said "puzzle
  nights", now "puzzle-solving"). Not applied: removing the placeholder email (already
  waiting on Nick, see Open items); its other fact flags were existing site copy.
- Verification: `npm run check` (6 pages, 179 references), `git diff --check`,
  `python scripts/test_calendar.py` all passed. Playwright + Edge, all six pages at
  390 and 1440px, light and dark: no overflow or console errors; screenshots reviewed.
  Rendered-pixel contrast on all text including over the art: 0 below AA (lowest 4.7:1,
  hero caption in light). Outline buttons/tabs 3:1 or better. Keyboard: tabs (arrows,
  Home/End, Tab into panel), menu, Escape, skip link; theme persists across pages.
  Reduced motion, reduced transparency and forced colours checked by emulation.
- Not tested: real phones (frame rate was measured only on a desktop GPU; phones skip
  the comet halos as a precaution), iOS Safari, a screen reader, Lighthouse.
  `<use href="assets/lorenz.svg#lorenz">` needs http(s); opening the HTML file
  directly (`file://`) shows no attractor. Use `npm run dev`.

- Latest link update (Codex, complete): Nick supplied
  `https://gatech.campuslabs.com/engage/organization/macs`. Replaced seven Engage
  placeholders (six page footers and Join step 3); shared content notes updated.
  Checks: exact URL coverage, `npm run check`, and `git diff --check` passed.
  No styling changes, commit, push, or deployment.

- Latest user request for **Codex**: build the website calendar using only the
  four Trackmania RL dates (Jan 26, Feb 2, Feb 9, Feb 16; using 2027 from the draft
  weekdays). Times/locations remain TBA. User also supplied exact GroupMe/signup
  URLs. This supersedes the earlier content-only split for this narrow task.
- Codex scope: new `css/calendar.css`, `js/calendar.js`, calendar `.ics`, the
  calendar section of `events.html`, exact channel href replacements, and content
  notes/tests. Preserve Claude's shared CSS/JS and other page structure.
- Codex calendar task: complete; no active Codex edits. January 26, February 2,
  9, 16 (2027), with time/location TBA. Native website month grid and static
  agenda, per-session Google templates, and `trackmania-rl.ics` snapshot download.
- Codex verification: `python scripts/test_calendar.py` passed (1440/390/360px,
  light/dark, navigation/anchors, no-JS agenda, timezone behavior, ICS formatting,
  download and MIME, correct Google template dates, exact channel URLs).
  No JS errors or horizontal overflow. Screenshots in `.local/calendar-qa/`
  visually inspected. `npm run check`: 6 pages, 184 references; diff check passed.
- Supplied GroupMe and General Membership Form URLs returned HTTP 200; wired
  into all six page footers and Join. The form is labeled membership, not mailing
  list. See `docs/club-content.md` for current values. Nothing committed/pushed.

- Owner: **none**. Claude's UI/UX pass is complete (December 5, 2026); nothing
  committed or pushed.
- Split (Nick): Claude does web dev and UI/UX; Codex supplies anything that needs
  knowledge of the club (`docs/content-requests.md` → `docs/club-content.md`).

### Claude's UI/UX pass (done)

- All six pages: skip link (`<main id="main" tabindex="-1">`), theme-aware favicon,
  `apple-touch-icon.png`, `theme-color` metas, menu `aria-controls`, theme button
  `aria-pressed`, empty `alt` on the nav logo (the link's `aria-label` names it), and a
  footer split into pages and club channels (one row on desktop, two lines on phones).
- New `404.html` (GitHub Pages serves it for missing URLs; relative links cover
  one-level misses). The local `npm run dev` server doesn't map missing URLs to it.
- `css/style.css`: dark-theme primary buttons now butter yellow with dark ink, matching
  the hero; exec board wraps two per row on phones; `--ink-pale`/`--blue-deep` and the
  light glass tint (`--lg-tint-frost` 0.40) tuned so all panel text is AA over the
  painting; links have a resting underline; current page underlined in the nav;
  hamburger becomes a close cross; Join pill centred in the mobile menu; themed text
  selection; opaque hovers under reduced transparency; FAQ plus hidden from screen
  readers. Removed the old calendar iframe/placeholder rules (Codex's calendar
  replaced them).
- `js/main.js`: opening the menu moves focus into it; Escape, tabbing out, a tap
  outside (`pointerdown`), or widening to desktop closes it; the theme toggle keeps
  `aria-pressed` and `theme-color` in sync; current-page match works without
  `.html`; reveal observer uses threshold 0.
- Antigravity did a read-only review (plan mode). Applied 14 of its 15 findings.
  Skipped: rewriting the Past workshops grid as a list (its four identical
  "Materials" links get their purpose from the item heading, so it passes WCAG 2.4.4,
  and they are still placeholders).
- Verification: `npm run check` (6 pages, 184 references) and `git diff --check`
  passed. Playwright + Edge at 390px and 1440px, light and dark, all six pages: no
  horizontal overflow or console errors. Measured contrast on rendered pixels for
  all text inside glass panels (worst 10% of background): 0 below AA in either theme;
  primary buttons 6.9:1 or better. Keyboard: menu Tab order, Escape, skip link and
  theme toggle tested. Not tested: real iOS Safari, a screen reader, Lighthouse.

### Open items

- Content still missing (Codex/Nick): club email (footer still
  `mailto:you@gatech.edu`), Trackmania session titles and slide/code links, past
  workshop materials and Drive archive, public site URL (needed for Open Graph tags).
- Spec choices worth revisiting with Nick: Resources "Past workshops" repeats the
  Events "Past events" list word for word.
- Codex's "Concrete functionality/content pass for Claude" (`docs/club-content.md`):
  item 6 (menu, skip link) is done. The theme button keeps the toggle-button
  pattern (`aria-label="Dark mode"` + `aria-pressed`) rather than a next-action label;
  using both at once is an ARIA anti-pattern. Items 1–3, 5 and 7 (outside learning
  resources, removing `#` links and placeholder session rows, footer channels, Join
  FAQ claims, a checker rule against bare `#`) are waiting for Nick's go-ahead,
  because they remove or relabel visible content. Also for Nick: Codex found no
  evidence that the four "Past events" took place (they appear as plans).

### Previous task (done)

- Task: workspace preparation completed on December 5, 2026.
- Base: `main`, cloned from https://github.com/AadarshJena/MACS-GT at `70e26a1`.
- Setup changes: shared instructions, agent entry points, README, local preview,
  checks, editor tasks, and local-file ignore rules. No website content changed.
- Commit/push: setup remains uncommitted; nothing published.
- Verification: `npm run check` passed (5 HTML pages, 148 local references, site
  JavaScript syntax); tooling syntax and JSON configurations passed; checker
  rejected a temporary broken-link fixture and ignored commented references.
  HTTP smoke checks passed for all five pages and sampled assets, HEAD/MIME,
  missing files, traversal, malformed URLs, and unsupported methods.
  `git diff --check` passed; public site, deployment, and EventAdderApp unchanged;
  local HEAD matches origin/main. Visual browser checks were not run (no UI edits).
- Preview: launched at http://127.0.0.1:3000 during setup. If it has stopped,
  restart with `npm run dev`.

## Existing project context

- The public site is static and has no build dependencies.
- `EventAdderApp/` files are empty placeholders.
- Existing `#` links and placeholder contact details need real organization
  information before replacement; this setup does not fill them in.
- The Agentation feedback toolbar uses CDN modules and only loads locally.
- Claude and Antigravity executables were not found on the current terminal PATH;
  installed GUI apps/extensions and their sign-in state were not checked.

## Next handoff

Replace the Current work fields with the active owner, requested task, files being
edited, changes, verification results, and any remaining issue. Inspect Git status
and diff first; this file is not a lock and can become stale.
