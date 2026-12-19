Branch: slice/restyle-homepage-with-tailwind
Status: shipped

## Problem Statement

The homepage's look is a 278-line style block written by hand, plus inline styles throughout its phone and console
mockups. The charter now asks for Tailwind with as little custom CSS as possible, and the document pages, next on the
backlog, are to share the homepage's look from one Tailwind theme that doesn't exist yet. The page follows the device's
light or dark setting, and its CSS already has rules for a chosen theme, but nothing lets a visitor choose one.

## Solution

The homepage is rebuilt with Tailwind utilities on its own markup, from a theme that holds today's colour tokens, light
and dark, and today's fonts, breakpoints and animations, and it looks exactly as it does today in every view compared.
Its nav gains a sun/moon button, beside Get in touch, that switches the page between light and dark; the choice is remembered in the
browser, and every page, the document pages included, opens in it. The document pages keep their own stylesheet and
look until the next backlog item.

## User Stories

1. As a visitor, I want the homepage to look exactly as it does today, light and dark, from a phone to a desktop, in
   Chrome and Safari, so that the rebuild changes nothing I see.
2. As a visitor, I want the moving parts to move as today (the orbit rings, the hero phone's screens and tags, the ring
   of steps, the filing track, the security disc, the organization lanes), a click on a step to jump to it, and nothing
   to move when my device asks for reduced motion, so that the page behaves as before.
3. As a visitor, I want hover and keyboard focus to look as today, so that I can see what I'm on.
4. As a visitor, I want the contact form's marked fields, its "Sending…" line, its failure notice (also when I send
   again after it) and its thanks to look as today, so that the form works as before.
5. As a visitor, I want a sun/moon button in the nav that switches the page between light and dark, so that I can
   read it the way I like whatever my device is set to.
6. As a visitor, I want my choice kept when I come back or open the privacy policy, the support page or a missing page,
   with no flash of the other theme first, so that I choose once.
7. As an app user who hasn't chosen a theme, I want /privacy and /support to look exactly as today, so that the store
   listings show what they always have.

Support is unaffected: the contact form sends as today.

## Implementation Decisions

- Tailwind 4.3.5 through its Vite plugin: `tailwindcss` and `@tailwindcss/vite` are devDependencies beside Astro.
  Neither they nor their dependencies have install scripts for pnpm to approve.
- One new stylesheet, beside the document pages' stylesheet, imports Tailwind (Preflight included) and holds the theme.
  Only the homepage imports it, so the document pages' CSS doesn't change. Tailwind looks for classes in the site's
  source only, not the docs and specs, so a doc edit never changes the homepage's CSS.
- The theme holds today's colour variables as Tailwind colours under today's names (`navy`, `deep`, `gold`, `gl`, `on`,
  `bg`, `panel`, `ink`, `head`, `muted`, `rule`, `acc`, `stone`, `err`; settled with the owner), light and dark through
  `light-dark()` as today. It also holds the fonts (Barlow first for sans; Georgia for serif, since Tailwind's default
  serif starts with `ui-serif`, which Safari renders as New York), CSS's `ease` as the default transition easing
  (Tailwind's is `cubic-bezier(0.4, 0, 0.2, 1)`), today's keyframes as `--animate-*`, and the four breakpoints as custom
  variants holding today's `max-width` queries word for word (900, 600, 520 and 420px). Tailwind's own `max-[900px]:`
  compiles to `width < 900px`, which leaves out 900px itself (checked in 4.3.5).
- The style block goes. Its rules and the mockups' inline styles become utilities on the elements, repeated where the
  page repeats a piece (the wordmark four times, the phone frame three), with no new components (settled with the
  owner; Tailwind's docs advise multi-cursor editing for repetition within one file). Only the ring's computed node
  positions stay inline. Custom CSS goes in only where the current Tailwind docs offer nothing, checked as the backlog
  item says.
- A literal colour equal to a fixed token uses the token, with an opacity modifier for its translucent forms. The
  mockups keep their fixed light colours in dark mode, as today, so a colour that changes with the theme isn't used for
  them. Other literals stay arbitrary values.
- Preflight replaces the page's own reset. Where it moves something (the hero's fact list loses its bottom margin,
  inline icons become blocks), utilities restore today's look. Today's reset also gives every element `min-width: 0`,
  which Preflight doesn't; that stays page-wide, so flex items such as the console's address bar still shrink on phones.
- The script's state classes (`on`, `thanks`, `failed`) stay, styled with variants. The submit handler sets the status
  line's whole class attribute (`''` on each send, `'failed'` on a failure), which would wipe its utilities, so it adds
  and removes `failed` instead. Markup the script writes (the steps, the ring's buttons, the mock form's fields, the
  table rows, the lanes, the top tag, the failure notice and the thanks) carries its utilities as whole class strings,
  so Tailwind finds them.
- The page colour, font, smooth scrolling and its offset, and the colour scheme go on `<html>` and `<body>` through
  optional class props on the shared layout, which only the homepage passes.
- Reduced motion behaves as today: nothing animates or transitions, the lanes wrap into one still lane, the signature
  shows drawn and scrolling jumps.
- Known differences, settled with the owner: on phones, Preflight turns off the tap highlight, and Tailwind's `hover:`
  only applies on devices that can hover, so a tapped button no longer stays in its hover look; Preflight also stops iOS
  Safari adjusting text size when the phone turns sideways.
- The theme switch is an icon button in the nav, just before Get in touch, styled like the nav's links (their colour
  and opacity, gold on hover, the gold focus ring). It shows a moon while the page is light and a sun while it's dark, decided by a `dark:` custom
  variant that reads the chosen theme first and the device's setting otherwise, so the icon is right before any script
  runs. Its accessible name says what it does, the same in both themes. A click turns the page to the other theme by
  setting the root's `data-theme`, which today's CSS on every page already maps to light or dark, cross-fading the
  whole page through a view transition where the browser has one and motion isn't reduced (an instant flip
  otherwise), then stores the choice in the browser; the flip is started before the choice is stored, so with
  storage blocked the page still switches. A small inline script in
  the shared layout's `<head>` applies a stored choice before the page paints, so every page opens in it with no flash,
  the document pages included (they get no button until the next item). A visitor who never clicks keeps following the
  device, as today. The stored choice is one word under one key in the visitor's browser; changing it later only
  forgets choices, so it isn't hard to reverse and gets no ADR.
- The README gains a line on Tailwind and where the theme lives (loaded only by the homepage for now), and one on the
  theme switch (the shared layout's head applies the stored choice). The document pages' backlog item gains the switch.

## Test plan

Every row is fix-only: nothing here is a critical path or Severe. The contact form's critical path keeps its Worker
test; its page side stays a by-hand run, as the contact form slice left it, since a kept browser test needs Playwright
as a dependency.

| # | Scenario (what the actor does and sees) | Source | Test | Test lives in | How the test produces it |
|---|---|---|---|---|---|
| T1 | With no theme chosen, the homepage matches master's pixel for pixel at 1440, 900, 520 and 390px wide, light and dark, in Chromium and WebKit, the switch aside | story 1; the backlog item's views, widened by the owner to 390px and WebKit | fix-only | none | run: a throwaway Playwright script in the scratchpad (not a repo dependency), on the Chromium and WebKit already cached on this machine: full-page screenshots of master's build and the slice's, animations and timers held at their start, the switch removed from the slice's page; no pixel more than 2/255 off in any channel |
| T2 | At exactly 900px wide the page shows today's one-column layout | documented: Tailwind 4.3.5 compiles `max-[900px]:` to `width < 900px` (compiled 2026-12-18); produced by our code: today's queries include 900px | fix-only | none | run: T1's 900px views |
| T3 | In Safari the wordmarks and the security section's 88 are in Georgia, as today | documented: Tailwind's default serif stack starts with `ui-serif`, which Safari renders as New York | fix-only | none | run: T1's WebKit views |
| T4 | The moving parts move as today, and a click on a step of the ring jumps to it | story 2 | fix-only | none | run: both pages side by side in a browser through a full cycle, then a click on a step |
| T5 | With reduced motion on, nothing moves, the lanes wrap into one still lane and the signature shows drawn, as today | story 2 | fix-only | none | run: T1's script with reduced motion emulated, 1440px wide, light, Chromium |
| T6 | Hover and keyboard focus look as today: the buttons lift and change colour, the nav and footer links turn gold, links and buttons get the gold ring, form fields a gold border | story 3 | fix-only | none | run: by hand on both pages, hovering, then tabbing through |
| T7 | The contact form's marks, "Sending…" and thanks look as today | story 4 | fix-only | none | run: `pnpm preview`, Send on the empty form, then a valid send (`wrangler dev`'s binding accepts it), beside master's page |
| T8 | A send fails, then the visitor sends again: the failure notice shows with its red border and link, then the line goes back to its plain look with "Sending…" | story 4; produced by our code: the submit handler sets the status line's whole class attribute | fix-only | none | run: the preview server stopped before Send, restarted, then Send again |
| T9 | On a light device the switch shows a moon; a click turns the page dark, matching T1's dark view, and shows a sun; a second click turns it back. From a dark device it starts with the sun | story 5 | fix-only | none | run: T1's script: click the switch and compare with the dark baseline, click again and compare with the light one; the same from a dark device |
| T10 | After choosing dark, a reload, /privacy, /support and a missing page all open dark, with no light flash | story 6; produced by our code: a choice applied after the page paints would flash | fix-only | none | run: choose dark in Chromium and WebKit, reload and open each page; the built pages run the stored-choice script in `<head>`, before anything paints |
| T11 | With no theme chosen, /privacy, /support and the 404 look as today | story 7 | fix-only | none | run: T1's script on the three pages, 1440 and 390px wide, light and dark, Chromium; their CSS is byte-identical to master's build |

Probes dropped:

- **Concurrency**: a choice made in one tab shows in another at its next load; nothing else runs at once.
- **Lifecycle**: with JavaScript off (a non-default setting) the script-filled parts stay empty, as today, and the
  switch does nothing.
- **Partial writes**, **Isolation**: the choice is one word in the visitor's own browser.
- **Old data and old clients**: nothing was stored before this slice; a cached old page keeps its old hashed
  stylesheet, as with every deploy.
- **Config and permissions**: with site storage blocked (a non-default setting) the switch still flips the page, and
  the choice isn't kept. The theme lives in CSS, so a mistake fails `pnpm build`.
- **Dependencies**: Tailwind runs only at build time.
- **Limits**: the content doesn't change. A stored value other than light or dark (only the switch writes one) matches
  neither theme rule, so the page follows the device.
- **Secrets**: the stored choice never leaves the browser; the privacy policy, which covers the app, doesn't change.
- **Assumptions**: Tailwind's browser floor sits under the floor today's `light-dark()` already sets, except Firefox
  120–127, for which 4.3.5's output carries fallbacks.
- **Promises**: none broken. The README gains Tailwind, the theme and the switch; the document pages' backlog item
  gains the switch.

## Out of Scope

- The document pages' look and their own theme switch: the next backlog item. Here they only follow a stored choice.
- Going back to following the device once a theme is chosen, short of clearing site data.
- Deploying (`pnpm deploy`).
- A kept browser test: it needs Playwright as a dependency, which the charter asks about first.
- The privacy policy and support page wording, and where the contact form's email goes.

## Further Notes

- The owner kept the theme switch in this slice rather than the backlog, and placed it "in the header or footer". Shape put it in the footer, thinking the nav on a 360px phone had no room;
  at hand-back the owner asked for the header, and the nav at 360px has 61px between the wordmark and Get in touch,
  room for the button. At 320px it doesn't fit, but master already scrolls sideways there.
- More traps, checked in Tailwind 4.3.5 on 2026-12-18: `hover:` sits inside `@media (hover: hover)` (settled above);
  the default transition is 150ms; the `translate`, `scale` and `rotate` utilities set those individual properties, not
  `transform`, so a transition has to name them (Tailwind's `transition-transform` does) for the buttons' lift to ease;
  the ring's SVG strokes name today's `--rule` variable in attributes, and Tailwind's colours live under `--color-`.
- The Routes smoke run applies: the slice touches the source and the Astro config.
- The profile's Stop command doesn't match the preview process (a backlog item); stop `wrangler.js dev --port <port>`.

## Progress

- Shape: done
- Build effort: max — Shape found it harder than its item suggested: a literal port breaks the 900px layout, the
  failure notice and Safari's wordmark
- defect outside scope, for Merge's backlog: the README's endpoint line, the criteria's critical path, the profile's
  Actors and the charter's goal 2 still say the contact form goes to support@cd88direct.com; the Worker, the page and
  the Wrangler config send to hello@cd88direct.com since "Route the contact form to hello@ and rename its roles"
- defect outside scope, for Merge's backlog: the profile's "Slices since the last audit" counts merge commits, and a
  local ship fast-forwards, so it reads 0 after any number of slices
- kit proposal, for Merge's report: Grill asks through a named member's story; for a static marketing site the owner
  found the persona beside the point ("It's just a static marketing site"): name the page, width and browser instead
- Read: done
- TDD: done. Every row fix-only, run by throwaway Playwright scripts in the scratchpad (Playwright 1.63 from another
  checkout, Chromium 153 and WebKit 26.6 as cached) against master's build, then deleted. T1: the 16 views match, no
  channel more than 2/255 off; WebKit's antialiasing varies up to 5/255 between two captures of the same build, so each
  WebKit view is three captures a side; pages are captured in a viewport as tall as the page, since Chromium's
  beyond-the-viewport capture drew the contact form's select text 1px lower on the slice only, though it matches
  scrolled into view. T2, T3: by T1's 900px and WebKit views. T4: twelve timer states through a full cycle, every CSS
  animation held at five times, and a click on a step and on a ring node match in both browsers; every animation's
  keyframes and timing are master's; the steps' and ring's transitions name Tailwind's colour list, and the buttons'
  `translate, background-color`, for master's single properties, and only those change. T5: no element animates or
  transitions, scrolling is instant, two captures 4s apart match, and the view matches. T6: hovering each link and
  button and tabbing through (Option-Tab in WebKit) match around the target; one ring's corner antialiased 5/255 off
  in one of three Chromium runs. T7, T8: each form state matches at 1440 and 390px in both browsers with the POST held,
  failed or accepted by the script; on `pnpm preview` the empty Send marks the three fields, a valid one gets 204 and
  the thanks, and with the server stopped the notice shows with its link, then after a restart Send shows a plain
  "Sending…" and the thanks. T9: red with no switch, then green in both browsers at 1440 and 390px, compared with
  master with the same theme chosen: in Chromium a chosen theme draws that select text 1px lower than the device's
  setting does, on master too. T10: red, then green in both browsers: the reload, /privacy, /support and the 404 carry
  `data-theme="dark"` before `<body>` exists, and / and /privacy match master with dark chosen. T11: the 12 views match
  exactly; their inline CSS is byte-identical to master's and they load no other stylesheet
- found in TDD: circles keep `rounded-[50%]`, since Chromium antialiases `rounded-full`'s infinite radius on large
  circles differently; shadows are `[box-shadow:…]`, since WebKit antialiases the four empty shadows Tailwind's
  `shadow-*` adds into rounded edges; form controls need `font-normal` (Preflight's `font: inherit` takes the label's
  500); the select's options get back the 2px and 1px padding Preflight removes
- known difference, for Merge's report: master's built CSS keeps only `-webkit-backdrop-filter` on the nav (the
  minifier drops the standard declaration), so Chromium shows the nav unblurred today; the slice's nav blurs in
  Chromium too, as in Safari and as the source intended. At scroll 0 nothing differs; with content under the nav,
  Chromium differs there by up to 10/255
- observed, not guarded: at 320px wide the switch touches the email link; master already scrolls sideways at 320px
- passed pnpm build eb2ddefaa42dc647912875a6df98dd707d73d617
- passed pnpm test eb2ddefaa42dc647912875a6df98dd707d73d617
- rebased onto master 0ac2f1c, which landed during Build ("Report the Worker's errors to Sentry instead of Workers
  Logs"): `package.json` keeps both sides' entries and `pnpm install` merged the lockfile; the rebuilt `dist/` is
  byte-identical to the one T1–T11 ran on
- passed pnpm build 086c0d0694b3fa7c8c068043367cf4a072ad25c6
- passed pnpm test 086c0d0694b3fa7c8c068043367cf4a072ad25c6
- Tidy: done. Every hunk read; the nav's class moved ahead of its label like the page's other elements, and the
  breakpoints' comment says why in present terms; the build is the tested one but for that attribute order
- passed pnpm build 3e518f9593e2b8185bdbbcfb3e446b3c8c00bffd
- passed pnpm test 3e518f9593e2b8185bdbbcfb3e446b3c8c00bffd
- Smoke: done. Routes on `pnpm preview --port 8792`: `/`, `/privacy`, `/support` and the homepage's stylesheet 200,
  `/privacy/` 307 to `/privacy`, an unknown path 404, `GET /api/contact` 405, a POST missing fields 422; stopped with
  `pkill -f "wrangler.js dev --port 8792"`. No new scenario: the slice adds no route. T7 and T8's preview runs passed
  again on the rebased Worker
- passed Routes 092716d91797b7357ec3695445a3b42982daf706
- decided in Build: colours inside arbitrary shadows and gradients, and the SVGs' own fill and stroke attributes, stay
  as written; where Preflight moved something, utilities restore it: `leading-[normal]` where a `font` shorthand set
  it, `underline` on the two links in text, `box-content` on the bordered pseudo-elements, `not-italic` on the filing
  icons' `em`, `max-w-full` on the orbit's SVG (wider than the hero below 1400px), `mb-[1em]` on the fact list,
  `inline align-baseline` on the inline icons
- Docs: done. README gains Tailwind, where the theme lives (only the homepage loads it for now) and the switch, its
  stored choice and the `<head>` script; the document pages' backlog item already gains the switch; the other open
  items still read true (the failure notice item: the resend's early return still comes before the class is cleared);
  the profile's Routes condition already covers `src/styles/global.css` via `src/`
- Review round 1: council (Claude Fable, Claude Opus, both T3 on claudeAgent_claude_personal, high), on 7cb39ef.
  Claude Opus APPROVE 9/10; Claude Fable CHANGES 8/10
- passed pnpm build 3db5de15b1e0172872536d474dcbcce1c6323d27
- passed pnpm test 3db5de15b1e0172872536d474dcbcce1c6323d27
- passed Routes 3db5de15b1e0172872536d474dcbcce1c6323d27
- F1 should src/styles/global.css:21 with a browser default font size above 16px, Tailwind's rem spacing and radii
  grow while the page's px text doesn't, so the mockups and nav distort (master is all px) — fixed 23b2483: the theme's
  `--spacing` and the four radii used are in px; confirmed by a throwaway Playwright run at `defaultFontSize=24`
  (phone frame padding 18px and nav 103px before, 12px and 69px after, as at 16); the built CSS differs only in those
  five variables, equal at the default size
- F2 nit src/pages/index.astro:529 a click on the theme switch snaps the page while the steps and ring pills fade over
  300ms in the old theme's colours — declined (nit)
- Review round 2: Claude Fable only (Claude Opus's APPROVE 9/10 stands), on 23b2483: APPROVE 9/10, F1 resolved, no
  new findings. Agreed
- Review: done. Code diff (specs aside) +633/-573 before review, +639/-573 after
- handed back on 0ac2f1c
- user feedback: move the theme switch to the header → fixed: an icon button in the nav before Get in touch, in the
  nav links' colour and opacity; at 360px it fits (25px to the wordmark, no sideways scroll) in Chromium and WebKit,
  with the button 32px and its gap 4px at 420px and under; at 320px the page scrolls 10px sideways, as master already
  does there
- user feedback: fade between the themes → fixed: the flip runs in a view transition (the browser's 250ms cross-fade)
  where `document.startViewTransition` exists and motion isn't reduced, instant otherwise; checked in Chromium and
  WebKit: two clicks flip and store dark then light, with motion reduced no transition starts, with storage blocked
  the page still flips. F2's lagging step colours now play under the fade (their 300ms against its 250ms)
- passed pnpm build b1eeffcf1a6c79f7821f93e6b7f3ae10404e19ac
- passed pnpm test b1eeffcf1a6c79f7821f93e6b7f3ae10404e19ac
- passed Routes b1eeffcf1a6c79f7821f93e6b7f3ae10404e19ac
- user approved shipping
