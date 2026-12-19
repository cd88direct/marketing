# Backlog

- **Restyle the document pages with Tailwind, in the homepage's look**: app users opening /privacy and /support, and
  anyone landing on the 404, see pages that share the homepage's palette and styling, built from the same Tailwind
  theme. `src/styles/document.css` goes. Depends on Restyle the homepage with Tailwind.
  - Which parts of the homepage they take (nav bar, wordmark, buttons, type scale, section labels) is open. Settle it
    when the slice starts.
  - Check the current Tailwind docs before writing any custom CSS, as for the homepage.
  - They get the homepage's light/dark switch too. They already open in the theme a visitor chose on the homepage.
  - The privacy policy and support page keep their wording, and the URLs stay the same.
- **Fix the profile's Stack Stop command**: agents running a lane stop the preview server they started. Today
  `pkill -f "wrangler dev --port <port>"` in `docs/agents/workflow.md` matches nothing, since the process runs as
  `wrangler.js dev --port <port>`, so the server keeps running. Depends on nothing.
- **Clear the failure notice when a resend fails validation**: a visitor whose send failed, who then clicks Send with a
  field left empty, sees only the field's mark, not the old "That didn't go through" notice beside it. Depends on
  nothing.
  - Found in review of the contact form slice (`src/pages/index.astro`, the submit handler's early return).
- **Point the docs at hello@ for the contact form**: whoever reads the contact form's messages finds the right inbox
  named. The README's `POST /api/contact` line, the criteria's critical path, the profile's Actors and the charter's
  goal 2 still say support@cd88direct.com, though the Worker, the page and the Wrangler config send to
  hello@cd88direct.com since "Route the contact form to hello@ and rename its roles". Depends on nothing.
- **Count local ships in the profile's slices-since-audit**: `/slice` asks for an audit when it is due. The profile's
  Tracker counts merge commits with `slice/` in them, but a local ship fast-forwards, so the count reads 0 after any
  number of slices. Depends on nothing.
