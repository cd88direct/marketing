# Workflow

The profile the agent-kit plugin's skills read. They refer to each section heading below by name; keep the headings.

- **Base branch**: `master`
- **Actors**: visitors (TPAs, brokers and carriers reading the homepage and sending the contact form), app users
  (field agents and app-store reviewers opening /privacy and /support from the app's store listings), support (whoever
  reads support@cd88direct.com).
- **Packs**: none

## Read

1. `README.md`

## Gates

- `pnpm build`
- `pnpm test`
- **Not read**: `*.md`

## Smoke

- **Routes**, when a slice touches `src/`, `worker/`, `public/`, `astro.config.mjs` or `wrangler.jsonc`: run
  `pnpm preview --port <port>`, then check that `/`, `/privacy` and `/support` return 200, `/privacy/` redirects to
  `/privacy`, an unknown path returns 404, `GET /api/contact` returns 405 and a POST missing fields returns 422. With
  `MAINTENANCE=on` in `.dev.vars`, `/` serves the maintenance page and `/privacy` and `/support` still return 200. A
  new scenario goes in this list.
- **Try it**: `pnpm preview`, then open http://localhost:8787. The contact form accepts posts, but `wrangler dev`
  delivers no mail.

## Stack

- **Start**: `pnpm install --frozen-lockfile && pnpm preview --port <free port>`, in the background
- **Health**: `curl -sf -o /dev/null http://localhost:<port>/`
- **Stop**: `pkill -f "wrangler dev --port <port>"`; its `dist/` and `.wrangler/` go with the worktree
- **Shared**: none

## Backlog

- **Where**: `docs/backlog.md`
- **Pick**: the top item.
- **Item format**: `- **Title**: what it does for which actor, and what it depends on.` in priority order. Detail that
  doesn't fit (examples, edge cases, open options) goes in indented sub-bullets under the item.
- **Never on the backlog**: none.

## Tracker

- **Spec**: `docs/specs/<slug>.md`, committed on branch `slice/<slug>`, first line `Branch: slice/<slug>`. Find a
  branch's spec with `grep -l '^Branch: slice/<slug>' docs/specs/*.md`.
- **Close**: after the merge, a commit on `master` removes the item from `docs/backlog.md` and adds `Status: shipped`
  under the spec's first line.
- **Slices since the last audit**: `git log master --merges --oneline <last audit commit>..master | grep -c 'slice/'`
  (from the first commit if there's no audit yet).

## Spec contents

None.

## Review

- **Max rounds**: 3
- **Pass score**: none
- **Also required**: none
- **Paid seats**: none

## Audit

Defaults.

## Architecture

Defaults.

## Docs

- `README.md`: when a route, a `package.json` script, the Worker's endpoints or the Cloudflare setup changes.
- `docs/backlog.md`: when a slice finishes or splits an item.

## Commits

- **Style**: an imperative, sentence-case subject saying what changed (e.g. "Build the site with Astro"), with no
  prefix and no trailer or AI attribution. An optional body explains why.
- **Audit commit**: `audit:`
- **Architecture commit**: `architecture:`
