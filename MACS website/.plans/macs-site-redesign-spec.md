# MACS@GT site redesign: spec

Status: approved via interview, 2026-11-28
Scope: all 5 pages in `MACS website/` (index, about, events, resources, join). Plain static HTML/CSS/JS, no build step. Hosted on GitHub Pages.

## 1. Direction

Minimal, calm, pastel. A cream page with one soft painted hero image whose edges dissolve into the page (Bao To), smooth frosted-glass cards (reference 1), and a two-tone headline that blurs in on load (reference video, 0.8–1.5s).

**Text rule:** only text a visitor needs. No eyebrow labels (small caps word over a heading), no gold bullet squares, no tag pills on cards, no subtitle paragraphs that repeat the heading, no "Ready to join?" bands on every page. Each section is a heading plus content, and the heading stays only when the content needs one.

## 2. Visual system

### Palette (muted pastel blue and yellow)

| Token | Light | Dark |
|---|---|---|
| `--bg` page | `#F5F1E8` warm cream | `#111827`-ish muted navy `#131B2E` |
| `--surface` | `#FBF9F4` | `#1A2440` |
| `--ink` text | `#1E2A44` muted navy | `#E9EDF5` |
| `--ink-pale` (two-tone pale, secondary) | `#97A3B8` | `#7D89A3` |
| `--blue` accent | `#9DB8D9` powder blue | `#8FA9CF` |
| `--blue-deep` links/focus | `#3F5D8A` | `#AFC4E3` |
| `--yellow` accent / primary button | `#EAD38C` butter | `#E3C977` |
| `--yellow-ink` text on yellow | `#3A3117` | `#2A2410` |
| `--glass-bg` | `rgba(255,255,255,.42)` | `rgba(30,42,68,.45)` |
| `--glass-border` | `rgba(255,255,255,.65)` | `rgba(255,255,255,.10)` |

Exact values may be tuned during the build to hit WCAG AA (4.5:1 body text, 3:1 large text) on both themes; tokens live in one `:root` block.

### Theme

- Light is the default; it follows `prefers-color-scheme`.
- A sun/moon toggle sits in the nav. The choice is saved in `localStorage` (inside try/catch) and set as `data-theme` on `<html>` before first paint, using an inline head script so there's no flash.
- Dark mode is a considered muted-navy theme, not an inversion. The hero painting stays the same, and the feather blends into the dark `--bg`.

### Typography

- Body and headings: the existing stack (SF Pro on Apple, Inter elsewhere), with tight tracking on headings (`-0.03em`).
- Pixel accent font: **Silkscreen** (Google Fonts) only for tiny functional data: dates, session numbers, and the count on past events. Never for section labels.

### Glass (smooth frosted, ref 1)

`background: var(--glass-bg); backdrop-filter: blur(18px) saturate(140%); border: 1px solid var(--glass-border); border-radius: 22px;` plus a soft inner top highlight (`inset 0 1px 0 rgba(255,255,255,.6)`) and a gentle diffuse shadow. Cards sit on a faint pastel gradient wash so the blur has something to catch. Provide an `@supports not (backdrop-filter)` fallback with a solid surface.

## 3. Global chrome

- **Removed:** the announcement bar.
- **Nav:** the logo (`assets/logo.png`, checked and cut out if it has a dark baked-in background so it sits cleanly on cream), then the links Events · About · Resources · a Join pill in yellow, then the theme toggle. Plain page background, no blur bar. The mobile hamburger stays (existing JS).
- **Footer:** one compact row with the logo, the nav links, GroupMe · Mailing list · GT Engage · Email (current TODO links kept), and © year. No tagline columns.

## 4. Home (`index.html`)

### Hero

- Layout: **inset image with feathered edges** (Bao To). The painting sits inside the page margins, at about 92vw max and roughly 1280px, with a large radius. All four edges dissolve into `--bg` through a `mask-image` combining a horizontal and a vertical linear gradient (`mask-composite: intersect`), plus a slight blur on the edge band to get Bao To's soft "felt" edge.
- Headline is **centered on the image** over the calm hazy sky. There's no panel and no scrim; legibility comes from the art (see §7).
  - Line 1, dark `--ink`: **Math and Computing**
  - Line 2, pale `--ink-pale`: **at Georgia Tech**
  - The two lines must read as one headline; in dark mode the text sits on a light image, so the headline keeps light-theme ink colors on the hero in both themes.
- Under the headline: one primary button, **Join MACS** (yellow). Nothing else in the hero.
- Hero height: about 78–86vh on desktop. On phones (≤480px) the image keeps a portrait-friendly crop (`object-position` aimed at Tech Tower), and the headline scales with `clamp()`.

### Hero text animation (blur-in, from the video)

- One-shot on load. Each line rises from `translateY(12px)`, `filter: blur(10px)`, `opacity: 0` to rest.
- Line 1 starts at 120ms, line 2 at 220ms, and the button at 360ms.
- Duration 700ms (marketing/explanatory tier, rare: once per page load), easing `cubic-bezier(0.23, 1, 0.32, 1)`.
- Implemented with a CSS `@keyframes` animation (it runs off the main thread while the hero image decodes), using `animation-fill-mode: both`.
- Reduced motion: opacity-only fade, 300ms, no blur, no translate.
- The image itself fades in (opacity 0→1, 600ms) once decoded, so it doesn't pop in half-loaded.

### Below the hero

1. **Why join:** three glass cards (Learn / Build / Connect). Each has a symbol (∑ λ ∞), a title and one line. No section heading, or at most one short one.
2. **Current series:** one wide glass card for **Train and Race your own Trackmania AI**, with the generated pastel race-track art, one line of description, and two links: Materials → Resources, and Next session → Events. Use no Trackmania logo or game art; the title is text only.
3. Remove Mission, FAQ and the CTA band from home.

## 5. Other pages

All of them get a simple page header with just the `h1` (no eyebrow, no subtitle unless it carries real info), the new palette and glass, and no CTA band.

- **About:** two or three sentences on what MACS is, plus a compact list of what we run (Workshops, Project series, Speakers, Socials) as one-liners. **Exec board** as glass cards with pastel initials avatars:
  - President: Nick Patel
  - Vice President: Aadarsh Jena
  - Treasurer: John Calame
  - Secretary: Andrew Dunn
  - Operations: Adaku Okeh
- **Events:** the Google Calendar embed (keep the placeholder plus instructions comment until the ID is provided; the frame is styled as a glass card), then "Add to Google Calendar" and "GT Engage" links. **Past events** as compact rows: Silkscreen index number, name, one line.
  - Monthly Jane Street Puzzle Solving
  - Registration Workshop with the Math Director
  - How to Get into Research (professors and students)
  - How to Read an ML Research Paper
  - Remove the three category cards (Workshops/Speakers/Socials).
- **Resources:** a current series block for **Train and Race your own Trackmania AI** with session rows (Silkscreen session numbers, title placeholders, Slides/Code links as TODO), then a past workshops grid as glass cards with placeholders kept.
- **Join:** four steps (GroupMe, Mailing list, GT Engage, Come to an event) as glass cards with one line each, then the FAQ (moved here from home and merged, no duplicates).

## 6. Motion (beyond the hero)

Per the animate skill rules:
- **Scroll reveals:** sections and cards fade in and rise 12px the first time they enter the viewport. IntersectionObserver adds a class, a CSS transition runs at 500ms with `cubic-bezier(0.23,1,0.32,1)`, and cards in a grid stagger by 60ms. It triggers once and never re-animates.
- **Card hover:** `translateY(-2px)` plus a slightly stronger shadow, 200ms `ease`, gated by `@media (hover:hover) and (pointer:fine)`.
- **Buttons:** press feedback with `scale(.97)` at 120ms.
- **None** on the nav, theme toggle or FAQ chevrons beyond a 150ms rotate.
- Never use `transition: all`, and animate only transform and opacity (plus filter for the hero blur-in).
- `prefers-reduced-motion`: reveals become a 200ms opacity fade only; the hover lift is removed.
- Content must be visible without JS: add the `.reveal` hiding class only when JS runs (`html.js`).

## 7. Generated images (Higgsfield)

Budget: **cheapest**. At most 2 images for the hero and 1 for the series card. Show the cost estimate before generating.

**Hero prompt intent:** a soft, bright, painted anime-style landscape (the same feel as the Golden Gate reference: clean painted shapes, gentle light, crisp detail), **soft morning haze**. In the foreground and middle is Georgia Tech's **Tech Tower**: a red-brick Victorian building with a tall central tower and the vertical "TECH" sign in gold letters, with green lawn and trees. **The Atlanta skyline** rises behind it, fading into pale morning mist. Muted pastel palette of powder blue, butter yellow, soft greens and warm cream. A **large calm, open hazy sky in the upper-center** gives room for a centered headline. Wide 16:9 or 21:9, no text, no people in the foreground, no watermark.

**Series art intent:** the same painted pastel style. An abstract stylized race track curving through a soft landscape with a small generic race car and subtle hints of a neural network or data overlay. No game logos, no text.

**Processing:** download the result, export at 2560px wide as AVIF, WebP and JPEG fallbacks, and serve through `<picture>` with `width`/`height` set and `fetchpriority="high"` on the hero. Store under `assets/`.

## 8. Agentation (dev-only)

Agentation is a React component, so it's loaded **only on localhost**. A small `js/dev-feedback.js` checks that `location.hostname` is `localhost` or `127.0.0.1`, then dynamically imports React, ReactDOM and Agentation from a pinned-version ESM CDN and mounts the toolbar into a detached root. Production visitors download nothing. Document in the spec's notes how to run locally (`bunx serve` or `python3 -m http.server`).

## 9. Acceptance criteria (must pass)

1. **Phone layout perfect:** at a 390px width, every page has no horizontal scroll, the hero headline is readable and unclipped, the feathered image looks intentional, and the nav menu works.
2. **Lighthouse 90+:** Performance and Accessibility are both ≥ 90 on home (mobile profile). The hero is AVIF/WebP, there's no layout shift from images, and fonts use `display=swap`.
3. Text contrast passes AA in both themes (headline over the image included).
4. No eyebrow labels, tag pills or filler paragraphs remain on any page.
5. Reduced motion is respected (built in per §6, though the user didn't make it a must-pass).
6. Visual check in a real browser (gstack `/browse`) at 1440px and 390px, light and dark, compared against the three references for: feathered edges, glass quality, headline blur-in feel, and pastel muting.

## 10. Out of scope / open items

- Real links for GroupMe, mailing list, Engage, calendar ID and session materials stay as TODO placeholders.
- No framework migration; no deploy setup (GitHub Pages config) in this pass.
- The reference video file stays out of the published site (add it to `.gitignore`).
