# Backlog

- **Restyle the homepage with Tailwind**: visitors see the homepage exactly as it looks today, its styles rebuilt as
  Tailwind utilities with as little custom CSS as possible. Adds the `tailwindcss` and `@tailwindcss/vite` dependencies
  and a theme holding the homepage's colour tokens, light and dark. Depends on nothing.
  - Custom CSS only for what utilities can't express, e.g. keyframes, the seal's `::after` ring, mask-image, the
    reduced-motion rule.
  - The script's state classes (`on`, `thanks`, `failed`) stay; style them with variants such as `[&.on]:`.
  - Compare against today's page in light and dark, at desktop width, 900px and 520px.
  - `src/styles/document.css` stays until the next item, so privacy, support and 404 don't change.
- **Restyle the document pages with Tailwind, in the homepage's look**: app users opening /privacy and /support, and
  anyone landing on the 404, see pages that share the homepage's palette and styling, built from the same Tailwind
  theme. `src/styles/document.css` goes. Depends on Restyle the homepage with Tailwind.
  - Which parts of the homepage they take (nav bar, wordmark, buttons, type scale, section labels) is open. Settle it
    when the slice starts.
  - The privacy policy and support page keep their wording, and the URLs stay the same.
- **Fix the profile's Stack Stop command**: agents running a lane stop the preview server they started. Today
  `pkill -f "wrangler dev --port <port>"` in `docs/agents/workflow.md` matches nothing, since the process runs as
  `wrangler.js dev --port <port>`, so the server keeps running. Depends on nothing.
- **Clear the failure notice when a resend fails validation**: a visitor whose send failed, who then clicks Send with a
  field left empty, sees only the field's mark, not the old "That didn't go through" notice beside it. Depends on
  nothing.
  - Found in review of the contact form slice (`src/pages/index.astro`, the submit handler's early return).
