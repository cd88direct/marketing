# Backlog

- **Finish the contact form**: visitors who leave out their name, email or message, or type an email that isn't valid,
  see that field marked, with a message beside it and focus moved to the first one. A sent or failed result is hard to
  miss. When `env.EMAIL.send` throws, the Worker logs the error and returns 502, so support can see why a message
  didn't arrive. Depends on nothing.
  - The rules come from the fields' own `required` and `type="email"` (the browser's constraint validation:
    `checkValidity`, `validationMessage`). The hand-written regex and the "Please add your name…" line go.
  - Success shows the thanks message in place of the form. Failure keeps what the visitor typed and the
    support@cd88direct.com link. Organization and role stay optional.
  - Observed 2026-12-18: a valid post to the deployed Worker failed ("That didn't go through"), while a post missing
    fields returns 422, so it fails at the send. Likely cause: cd88direct.com isn't onboarded to Email Service yet.
    That's a dashboard step for the owner, outside this item.
  - Smoke: no new local scenario, because `wrangler dev`'s email binding doesn't throw.
- **Fix the profile's Stack Stop command**: agents running a lane stop the preview server they started. Today
  `pkill -f "wrangler dev --port <port>"` in `docs/agents/workflow.md` matches nothing, since the process runs as
  `wrangler.js dev --port <port>`, so the server keeps running. Depends on nothing.
- **Clear the failure notice when a resend fails validation**: a visitor whose send failed, who then clicks Send with a
  field left empty, sees only the field's mark, not the old "That didn't go through" notice beside it. Depends on
  nothing.
  - Found in review of the contact form slice (`src/pages/index.astro`, the submit handler's early return).
