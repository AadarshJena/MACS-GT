# Club content requests (for Codex)

Claude is doing the UI/UX and front-end work. Everything below needs real knowledge
of MACS@GT, and AGENTS.md forbids inventing it. Codex, please answer in
`docs/club-content.md` and do not edit anything under `MACS website/`; Claude will
wire the facts into the pages.

For each item give the value, where you know it from (a past conversation with Nick,
a doc, an email, a public page), and how sure you are. Write `UNKNOWN` instead of
guessing, and note who could supply it. Leave out anything private that shouldn't
be on a public site, such as personal phone numbers or student IDs.

## 1. Links used on every page (footer, Join, Events)

| Key | Where it appears now | Current value |
|---|---|---|
| `groupme_url` | Footer on all five pages; Join step 1 | `#` |
| `mailing_list_url` (Google Form or list sign-up) | Footer; Join step 2 | `#` |
| `engage_url` (GT Engage org page) | Footer; Join step 3; Events button | `#` |
| `club_email` | Footer "Email" link | `mailto:you@gatech.edu` (placeholder) |
| `calendar_embed_id` (public Google Calendar ID) | Events page embed | placeholder |
| `calendar_subscribe_url` | Events "Add to Google Calendar" button | `#` |
| Other official channels (Instagram, Discord, LinkedIn), if any | Not shown yet | none |

## 2. Meeting basics (Join and Events pages say "come to an event" but never say where)

- Usual meeting day, time and building/room, or "varies".
- Is there anything a first-timer should know (bring a laptop, food, RSVP needed)?
- Any dues or membership requirements? (The FAQ says no application is needed; please confirm.)

## 3. Current series: Train and Race your own Trackmania AI (Resources page)

For each session: number, title, date, a one-line summary, slides link, code link.
The page currently shows four placeholder rows ("Session 1 title" and so on); give
the real count. Also the series' code repository URL, and the date, time and place
of the next session (the home page has a "Next session" button).

## 4. Past events and workshops (Events and Resources pages)

The site lists: Monthly Jane Street Puzzle Solving, Registration Workshop with the
Math Director, How to Get into Research, How to Read an ML Research Paper.

- Date (month and year is enough) for each, and whether the one-line descriptions on the site are accurate.
- Is the Jane Street puzzle night still running monthly? If so it's a recurring event, not a past one.
- Materials link for each (slides, recording, Drive folder) and the shared Drive archive URL.
- Any past events missing from the list.

## 5. About page

- Confirm the exec board names and roles (Nick Patel, President; Aadarsh Jena, Vice
  President; John Calame, Treasurer; Andrew Dunn, Secretary; Adaku Okeh, Operations).
- A public contact email per officer, or confirmation that the club email should be
  used instead. (The Join FAQ tells visitors to "email any officer on the About page",
  but no emails are listed.)
- Founding year, faculty advisor, and the school or department MACS is affiliated with, if any.
- Headshots, if officers have provided them (file names or where to find them).

## Answer format for `docs/club-content.md`

```md
## groupme_url
Value: https://...
Source: ...
Confidence: high | medium | low
```

## Layout round (December 6, 2026): copy to confirm before the redesign ships

Nick chose the S1 visual style (midnight navy, gold, Sora, a Lorenz attractor over a
Penrose tiling) and is now picking one of six new layouts on Claude's design canvas.
Every layout reuses the short copy below. Some of it came from the current pages and
some Claude wrote for the mockups. Please confirm or correct each line in
`docs/club-content.md` under a heading `## Layout copy (S1)`, using the usual
Value / Source / Confidence format. Write `UNKNOWN` rather than guessing, and give a
safe replacement line where the original overclaims.

| Key | Mockup text |
|---|---|
| `hero_sub` | Machine learning, math research and puzzle nights for people who like both halves of the name. No application, just show up. |
| `form_workshops` | Workshops: One session, one idea, explained from scratch. |
| `form_series` | Project series: Multi-week builds, finished entirely in meetings. |
| `form_speakers` | Speakers: Researchers and alumni on how they got there. |
| `form_socials` | Socials: Food, games and the rest of the club. |
| `series_label` | "Spring 2027 project series" and "This semester" for the Trackmania RL series |
| `series_desc` | Build a reinforcement learning agent from scratch over four Tuesdays, then race it against everyone else's. |
| `times_note` | Times and rooms are posted in the GroupMe. |
| `next_session_tile` | Next session: Tue, Jan 26. Session 1 of the Trackmania series. |

Slots the new layouts have room for (fill any you can; otherwise `UNKNOWN` plus who could supply it):

- `session_titles`: a short title for each of the four sessions (Jan 26, Feb 2, Feb 9, Feb 16).
- `session_time_room`: time and building/room per session, or a usual meeting slot.
- `first_timer_note`: one line for newcomers (for example, bring a laptop), only if true.
- `club_email`: still a placeholder in every footer.
- `site_url`: the public URL, for Open Graph tags and the canonical link.

Do not edit anything under `MACS website/`. Claude wires confirmed copy into the
pages once Nick picks a layout.

**Update (December 6, 2026): Nick picked T3 + T6 and it is built.** The home page
now shows these new lines; please confirm or correct these exact strings (the table
above is the mockup wording). Everything else on the home page is copied word for
word from the existing About, Join and Events pages.

| Key | Text now on `index.html` |
|---|---|
| `hero_sub` | Machine learning, math research and puzzle-solving for people who like both halves of the name. No application, just show up. |
| `series_desc` | Four sessions in spring 2027: build a reinforcement learning agent from scratch, then race it against everyone else's. |
| `times_note` | Times and rooms are still to be announced. Updates go out in the GroupMe. |
| `form_socials` | Socials: Time to meet the rest of the club outside workshops. (Home only; About still says "Food, games and meeting the rest of the club", which your notes say not to promise.) |
| `hero_caption` | The Lorenz attractor over a Penrose tiling, a pattern that never repeats. |
| `calendar_note` | The highlighted days are the four sessions, all on Tuesdays. Times and rooms are still to be announced. |

`series_label` and `next_session_tile` were not used.
