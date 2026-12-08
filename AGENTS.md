# Shared project instructions

## Project

MACS@GT is a static website for Georgia Tech's Mathematics and Computing Society.
The public site is in `MACS website/`: five HTML pages, `css/style.css`, shared
`js/main.js`, and image assets. There is no frontend framework or build step.
`EventAdderApp/` contains empty placeholders, not a working backend.
`.github/workflows/pages.yml` deploys only `MACS website/` on relevant pushes to main.

## Commands

Run commands from the repository root, using Node.js 22 or newer. No npm install is needed.

- `npm run dev`: preview at http://127.0.0.1:3000 (Ctrl+C stops it).
- `npm run check`: check local asset/page references and site JavaScript syntax.
- `git diff --check`: check whitespace before handing off.

For visual changes, also inspect the affected pages in a browser at desktop and
mobile widths, in both themes. Check navigation, mobile menu, and theme persistence
when changing shared layout or JavaScript. Report any checks you could not run.

## Editing

- Preserve the static site architecture unless the user requests a migration.
- Keep navigation/footer edits consistent across the five HTML pages and `404.html`.
- Preserve relative URLs so the site works under the GitHub Pages repository path.
- Preserve accessibility labels, reduced-motion/transparency support, responsive
  image sources, and light/dark theme behavior when editing the relevant elements.
- `js/dev-feedback.js` loads Agentation from a CDN only on localhost/127.0.0.1.
  Keep that hostname gate; its annotations can be copied to any of the agents.
- Do not invent organization contact details, event information, or resource links.
- Never place secrets or private agent configuration in the public site folder.

## Working together

Codex, Claude, and Antigravity share this file as the source of project guidance.
Read `docs/HANDOFF.md` and inspect `git status --short --branch` and the relevant
diff before editing. Existing uncommitted edits may belong to the user or another agent.

Use one editing agent at a time in this checkout. Record the active task, owner,
files, and verification in `docs/HANDOFF.md`; clear the owner when handing off.
This record is coordination, not a filesystem lock. If simultaneous editing is
requested, use separate branches and Git worktrees, then review and integrate changes.
Do not switch branches, stash, reset, clean, or discard another agent's work.

After a task, update the handoff with what changed, checks run, and remaining work.
Use the user's existing authorization for commits/pushes; workspace setup alone
does not authorize publishing. A site change pushed to main can deploy automatically.
