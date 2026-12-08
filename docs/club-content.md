# Club content for the website

Prepared by Codex on December 5, 2026, for Claude's active front-end pass.
This answers `docs/content-requests.md`. The original content-only pass was
followed by Nick's explicit request to build the Trackmania calendar and his
supplied channel URLs. The calendar and supplied links are now integrated and
tested; other suggested content changes below remain for Claude's broader pass.

## Latest user update: calendar and channel links

Nick requested the four Trackmania RL dates be added first, with no other event
types in the calendar. The website now shows January 26, February 2, February 9,
and February 16, using 2027 because it matches the draft weekdays. No time or
location was supplied, so both remain TBA. Sessions have generic numbered labels,
not invented curriculum titles.

- Website: `events.html#calendar`, with January/February navigation and static agenda.
- Download: `trackmania-rl.ics`, four tentative all-day date placeholders; imports
  do not auto-update and do not claim the workshops last all day.
- Per-session Google Calendar links open a date template; no event has been
  created in Nick's personal calendar or any shared Google Calendar.
- GroupMe, supplied verbatim by Nick:
  https://groupme.com/join_group/118019435/qT4XIPmv
- General membership form, supplied verbatim by Nick:
  https://docs.google.com/forms/d/1scISAU35S8SRatS_LRov-f5QKVNqRLg_BHPDNO-BBR4/viewform?usp=sf_link
- Both URLs returned HTTP 200. GroupMe redirects to web.groupme.com; the form
  redirects to its published `/forms/d/e/` URL and is titled "General Membership
  Form". Keep the user-supplied URLs in the site. Do not call the form a mailing
  list without evidence that it subscribes members to one.
- Exact channel hrefs were updated on all six pages, including Claude's 404 page;
  Join step 2 and footer labels now correctly describe a membership form.
- Browser/HTTP regression check: `python scripts/test_calendar.py` (Python
  Playwright and installed Edge required). Passed at 1440, 390, and 360px in both
  themes, with no JS errors or horizontal overflow. Verified no-JS agenda,
  month/anchor navigation, Google template dates, ICS formatting/download/MIME,
  timezone behavior, and channel links. Screenshots: `.local/calendar-qa/`.
- `npm run check` and `git diff --check` passed. No commit/push/deployment.

## Sources and publication boundary

- **S1:** [MACS@GT Doc supplied by Nick](https://docs.google.com/document/d/1C-mu6gAgpLDWtvvL_b2v1EWZ8Blw1stm95uulPICVdY/edit).
  Read all eight tabs: Oct 15, Sep 30, Sep 28, Sep 24, Stash of Ideas, Oct 28,
  2nd Semester Planning, and Nov 18. Last modified November 19, 2026.
- **S2:** Existing repository at `70e26a1`, particularly the five public pages.
  This is the current copy, not independent confirmation of club facts.
- **S3:** Public resource destinations checked through web reads on December 5,
  2026; links and their precise role are listed below.

S1 contains internal planning, tentative events, scheduling links, and leadership
application notes. Do not publish the document itself, its internal meeting poll,
leadership interview dates, or ChatGPT share links as club resources. Do not
convert a proposed event into a confirmed upcoming event or a completed workshop.
No credentials, personal phone numbers, or student IDs are included here.

## 1. Shared links and contact

### groupme_url
Value: https://groupme.com/join_group/118019435/qT4XIPmv
Source: Nick's latest direct message, verified to resolve with HTTP 200.
Confidence: high. Integrated on Join, calendar, and all page footers.

### mailing_list_url
Value: no verified mailing-list subscription URL, but Nick supplied the general
membership form linked in Latest user update above.
Source: Nick's direct message; live form title verified with a read-only HTTP GET.
Confidence: high for a membership form, unknown for email-subscription behavior.
Integration: linked as "Membership form" throughout the site, not "Mailing list".

### engage_url
Value: https://gatech.campuslabs.com/engage/organization/macs
Source: Nick supplied this exact official organization URL in chat on December 5, 2026.
Confidence: high based on the user's direct confirmation. Web reader could not
retrieve the destination; no claim of independent page-content verification.
Integration: added to all six page footers and Join step 3 (seven links total).
Use the organization URL, not the general GT Engage directory.

### club_email
Value: UNKNOWN.
Source: S1 contains no public club address. `you@gatech.edu` in S2 is a placeholder.
Confidence: high.
Needed from: Nick/the board.
Integration: remove the dummy mailto link. Do not guess officer addresses from
names or GitHub usernames. Until a real contact route is supplied, remove the
FAQ instruction to email an officer whose email is not actually listed.

### calendar_embed_id
Value: UNKNOWN.
Source: no public Google Calendar ID or embed URL in S1.
Confidence: high.
Integration: a native website calendar has been built instead; no external
calendar ID or account is required for its month grid, agenda, or download.

### calendar_subscribe_url
Value: no live subscription URL; `trackmania-rl.ics` is a downloadable snapshot.
Source: Nick authorized adding the four RL dates; implemented on the website.
Confidence: high for the calendar contents; time/location remain TBA.
Integration: the dead subscribe control was replaced with a working four-date
download plus individual Google Calendar templates. Explain that imports do not
auto-update. No existing external calendar was substituted.

### Other official channels
Value: UNKNOWN for Instagram, Discord invite, LinkedIn, or club GitHub organization.
Source: S1 Sep 28/Sep 30 discusses a possible MACS channel in the Math Discord,
not an established channel URL. Oct 15 lists individual GitHub usernames for
collaboration, not official club resource repositories.
Confidence: high that no official channel URL is established by these notes.
Needed from: Nick/the relevant channel administrator.

## 2. Meeting and membership basics

### Usual meeting day, time, building/room
Value: UNKNOWN; no confirmed recurring meeting location/time.
Source: S1 has individual historical/proposed times and a tentative semester plan.
The Oct 15 tab records a registration event in Howey L1, 5–6pm, Thursday Oct 22;
that is not evidence of a standing meeting slot. Stash of Ideas mentions a
Research Playbook event on Oct 8, 5–6pm, Klaus 1447, also in planning notes.
Confidence: high that a general meeting slot cannot be inferred.
Integration: "Dates and locations will be posted here once confirmed."

### First visit, laptop, food, RSVP
Value: UNKNOWN for laptop requirements, food, and RSVP policies.
Source: S1 does not establish any of these as a general policy.
Confidence: high.
Integration: do not promise food or no RSVP; give event-specific requirements
when a confirmed event is available.

### Dues
Value: "No dues" appears explicitly in the Sep 28 planning notes.
Source: S1, Sep 28.
Confidence: medium as a current policy; it is a dated planning statement.
Needed from: Nick to confirm it still applies before adding a fresh public claim.

### Application and eligibility
Value: S2 currently says no membership application is needed and all Georgia Tech
students may join. S1 does not independently confirm membership policy.
Confidence: medium; existing public copy only.
Integration: preserve existing membership copy unless corrected by Nick, without
presenting it as newly verified by the document. Nov 18's leadership application
timeline concerns officers, not ordinary membership.

## 3. Trackmania reinforcement-learning series

### Series concept
Value: a multiweek reinforcement-learning project using Trackmania.
Source: S1 Oct 28 and 2nd Semester Planning; S2 home/resources pages.
Confidence: high that this is a documented plan, not that it is already running.
Suggested public copy: "A planned workshop series on reinforcement learning
with Trackmania. Session details and materials will appear here when ready."
Do not call it the currently running series without confirmation from Nick.

### Session count and titles
Value: UNKNOWN for the final session count, real session titles, and curriculum.
Source: S1 lists RL1–RL4 in a draft schedule and separately suggests 4–6 sessions.
It does not give four verified session titles or summaries.
Confidence: high that the count is provisional.
Integration: replace "Session 1 title" and the other placeholder rows with a
single clear availability note; do not invent a syllabus just to fill the rows.

### Session dates
Value: January 26, February 2, February 9, and February 16, displayed for 2027.
Source: S1, 2nd Semester Planning. The tab omits the year; weekdays are consistent
with 2027, inferred from document timing rather than explicitly written there.
Confidence: Nick has now explicitly authorized adding these dates to the calendar;
the year is inferred from weekday alignment, and room/time remain unknown.
Integration: added only these four sessions, with times/locations TBA and imports
marked as tentative date placeholders. Do not add invented times, rooms, or RSVPs.

### Slides, code, repository, and next session
Value: UNKNOWN for all session slides, code links, series repository, and the
next confirmed session's date/time/place.
Source: S1 contains none of these. S2 links are placeholders.
Confidence: high.
Needed from: the workshop lead or Nick.
Integration: remove dead Slides/Code anchors. The homepage can link to
`resources.html#series` as "About the series" and `events.html` as "Event updates".
The Modeling the Invisible repository below is a separate project; do not use it
as the Trackmania series repository.

## 4. Past workshops, ongoing activities, and usable resources

### Monthly Jane Street Puzzle Solving
Value: puzzle-solving is a documented activity idea; a monthly cadence is planned.
Source: S1 Oct 28 and 2nd Semester Planning, which includes a proposed Jan 14 event
and the phrase "once a month". No evidence of completed sessions or a confirmed
recurring schedule is supplied.
Confidence: high for the theme; low for dates or current recurrence.
Public resource: https://www.janestreet.com/puzzles/ (official puzzle page, verified).
Label: "Jane Street puzzles" or "Try a puzzle". This is the puzzle publisher's
site, not slides or a recording from a MACS event.

### Registration Workshop / DegreeWork-shop
Value: registration/degree planning with Warnock is documented.
Source: S1 Oct 15, Sep 28, and Stash of Ideas. Oct 15 names Thursday Oct 22,
Howey L1, 5–6pm; 2026 is consistent with the document timing and weekday, but
the notes do not prove that the event actually took place.
Confidence: high for the topic, medium for the planned historical date/location,
low for a completed-event claim. No workshop slides/recording link supplied.
Public resource: https://degree-roadmap.gatech.edu/ (in S1 Oct 15; verified).
Label: "GT Degree Roadmap"; description: "Plan courses with Georgia Tech's
degree-planning tool." Do not label it as the workshop's slides.
Additional verified official reference:
https://catalog.gatech.edu/programs/mathematics-computing-bs/
Label: "Mathematics and Computing degree requirements". Link to the catalog
rather than reproducing requirements that may vary by catalog year.

### How to Get into Research / Research Playbook
Value: a research introduction with faculty/students is documented in planning.
Source: S1 Sep 30 and Stash of Ideas, which proposes Oct 8, 5–6pm, Klaus 1447.
Confidence: medium for a planned event; completion and year not explicitly verified.
Materials: UNKNOWN; no public slides, recording, or workshop-specific link.
Integration: preserve the topic if useful, but use "workshop themes" rather
than a dated past-events list unless Nick confirms it happened.

### How to Read an ML Research Paper
Value: a paper-reading session using "Attention Is All You Need" is proposed.
Source: S1 Oct 28 and 2nd Semester Planning, with a proposed Jan 21 date and no
explicit year/time/location. It is not evidence of a past completed workshop.
Confidence: high for the theme; low for a confirmed event date.
Public resource: https://arxiv.org/abs/1706.03762 (official arXiv paper, verified).
Label: "Read Attention Is All You Need". This is the original paper, not MACS slides.

### Modeling the Invisible
Value: an external modeling project referenced as inspiration for a competition.
Source: S1 Oct 15 (repository) and Stash of Ideas (challenge page).
Confidence: high; both public destinations were verified.
Code: https://github.com/jpsluka/modeling-the-invisible-workshop
Challenge: https://sites.google.com/iu.edu/modelingtheinvisibleworkshop/the-challenge
Suggested description: "Explore an external predictive-modeling challenge and
its code." Credit the external project; do not imply MACS authored it, that its
registration is a MACS RSVP, or that its datasets are the club's financial dataset.

### Shared workshop archive
Value: UNKNOWN.
Source: no shared workshop Drive archive URL in S1.
Confidence: high.
Integration: remove "Full archive on Google Drive" until there is a real archive.
Never substitute the internal planning document as the public archive.

### Other events
Value: S1 proposes financial modeling, LaTeX, recommendation engines, neural
networks, LeetCode, speakers, and hackathons. None are independently established
here as completed events. Do not add to a past-events history as facts.

## 5. About and officers

### Board names and roles
Value: S2 currently lists Nick Patel (President), Aadarsh Jena (Vice President),
John Calame (Treasurer), Andrew Dunn (Secretary), and Adaku Okeh (Operations).
Source: current `about.html`; S1 Sep 28 describes generic role responsibilities
but does not assign named officers. Individual GitHub usernames in Oct 15 do not
independently establish these assignments or name spelling.
Confidence: medium; preserve current spelling/roles, ask Nick for confirmation.

### Public officer contact emails
Value: UNKNOWN for every officer; the public club email is also unknown.
Source: no officer emails in S1 or S2.
Confidence: high.
Integration: change the FAQ's unsupported "email any officer on the About page"
instruction. Do not create nonfunctional Email buttons or guess email addresses.

### Founding year
Value: UNKNOWN.
Source: 2026 meeting notes and copyright do not establish a founding year.
Confidence: high.

### Faculty advisor
Value: UNKNOWN as a formally appointed role.
Source: S1 documents involvement by Warnock, not an explicit faculty-advisor
appointment. Do not infer an appointment from the meetings alone.
Confidence: high that the formal role is unverified.

### School affiliation
Value: Georgia Tech student community around mathematics and computing;
formal sponsorship/recognition by a particular school is UNKNOWN.
Source: S1 discusses seeking funding and official recognition. Do not turn those
plans into claims of official School of Mathematics or College of Computing sponsorship.
Confidence: high for the community context, low for a formal affiliation.

### Headshots
Value: no supplied officer headshots.
Source: current assets and S1. `assets/name.jpg` exists only as a commented-out
example in S2 and is not an available image.
Confidence: high.
Integration: keep the current initials until officers supply approved images.

## Concrete functionality/content pass for Claude

1. Replace supported resource links using the six verified destinations above:
   Jane Street, Degree Roadmap, degree catalog, arXiv paper, modeling code, and
   modeling challenge. Label them as outside learning resources rather than
   nonexistent MACS slides. A searchable/filterable library would make these useful.
2. Remove `href="#"`, placeholder mailto addresses, fake session titles, and the
   inactive calendar subscribe action. Where a real destination is still unknown,
   use ordinary availability text; keep the site usable without JavaScript.
3. Keep footer links consistent. Link to real local sections or omit unavailable
   channels rather than rendering controls that lead nowhere. If using the GT
   Engage directory, label it explicitly as the directory.
4. On Events, retain the implemented four-session RL calendar (authorized in
   Nick's latest message). Dates use 2027; times/rooms are TBA. It is a native
   site calendar with an ICS snapshot, not an externally subscribed Google calendar.
5. Fix the Join FAQ's claims that resources/slides and officer email addresses
   are already available. Separate ordinary membership from leadership applications.
6. For navigation: Escape closes the mobile menu and returns focus to its toggle;
   outside click, focus leaving the nav, and returning to desktop close stale menus;
   keep `aria-expanded`, `aria-controls`, and the open/close label synchronized.
   Use a keyboard skip link and a theme label that describes the next action.
7. Verify all five pages in both themes at phone/desktop widths; test menu, FAQ,
   resource filtering/empty/reset states, no-JavaScript reading/navigation, and
   local fragment links. Extend the existing checker to reject bare `#` anchors
   and dummy contact URLs so the missing-link problem does not silently return.

## Pending from Nick

Nick has supplied GroupMe, the general membership form, and the MACS GT Engage
organization URL; all three are integrated.
Still needed: public club email, confirmed event
times/rooms, Trackmania syllabus/materials, and archive URL. A dedicated public
Google Calendar is optional; the website calendar now works without one.
Fill unknown values only from Nick or a verified club source.

## Original content-pass verification (before calendar work)

- Read every tab of S1 and checked the current site against the content requests.
- Opened all six resource destinations plus the GT Engage directory using web
  reads; destinations resolved as described. This does not establish future
  availability or prove that a JavaScript app's full workflow works.
- Searched public web results for the club's official channels; none were verified.
- The original pass changed only this content file. Later calendar/link work and
  its verification are documented in Latest user update above.
