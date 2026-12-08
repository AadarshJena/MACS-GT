# MACS@GT

Static website for the Mathematics and Computing Society at Georgia Tech.

## Local preview

Install Node.js 22 or newer, then run these commands from the repository root:

```sh
npm run dev
```

Open http://127.0.0.1:3000. Stop the server with Ctrl+C. No dependency install or
build step is needed. To use a different port: `npm run dev -- --port 3001`.
Refresh the browser after edits; the server does not provide live reload.
Only `MACS website/` is served, so repository files and agent notes stay outside
the preview. Google Fonts and the optional local Agentation toolbar need internet
access. If Agentation cannot load, the site still works.

```sh
npm run check
git diff --check
```

The automated check validates local references in HTML/CSS and JavaScript syntax.
It does not validate external destinations, placeholder links, accessibility, or
visual behavior. Check affected pages in a browser after UI changes.

## Repository map

- `MACS website/`: public HTML, CSS, JavaScript, and assets.
- `EventAdderApp/`: empty event/integration placeholders; no backend to run yet.
- `.github/workflows/pages.yml`: GitHub Pages deployment of the public folder.
- `scripts/`: local preview and checks, using Node built-ins only.
- `AGENTS.md`: shared instructions; `docs/HANDOFF.md`: current work and context.

## Codex, Claude, and Antigravity

Open this repository root in each tool, rather than only `MACS website/`.
Read `AGENTS.md` and `docs/HANDOFF.md`, then check Git status before editing.
Keep one editing agent active in this checkout and pass work through the handoff.
Use separate branches/worktrees if you need concurrent editing; the handoff file
alone cannot prevent conflicts.

Claude Code imports the shared instructions through `CLAUDE.md`. Antigravity
supports root `AGENTS.md`; `.agent/rules/shared-workspace.md` also points older
workspace-rule setups to it. These are repository instructions, not an installation
of either app. Open the folder in your installed app and sign in there as needed.
For a plain Claude chat without workspace access, supply the relevant files and diff.

Starter prompt for either tool:

> Read AGENTS.md and docs/HANDOFF.md, inspect Git status and the existing diff,
> then continue with my requested task. Preserve other agents' edits and update
> the handoff with your changes and verification when finished.

VS Code-compatible editors can also run the preview and check through the tasks
in `.vscode/tasks.json`.

Instruction format references: [Claude Code memory](https://code.claude.com/docs/en/memory)
and [Antigravity rules](https://antigravity.google/docs/rules/).

## Updating and publishing

When the checkout is clean and no other agent is editing, use `git pull --ff-only`
to update from the configured upstream. If it is dirty or has diverged, inspect
and coordinate changes first.

Relevant pushes to `main` trigger GitHub Pages deployment. Review site changes
before pushing. The existing workflow excludes selected large source images and
reference videos from its upload; keep optimized image exports in sync with HTML.
