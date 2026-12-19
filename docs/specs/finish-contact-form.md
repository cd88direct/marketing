Branch: slice/finish-contact-form
Status: shipped

## Problem Statement

A visitor (a TPA, broker or carrier) who sends the homepage contact form with a field left out, or with a mistyped
email, gets one muted line under Send, "Please add your name, a work email and a message.", and nothing shows which
field is wrong. A sent or failed result is the same small line, easy to miss. When Email Service refuses a send, the
Worker throws, the visitor sees "That didn't go through", and support has no record of why. The deployed form fails
that way now (observed 2026-12-18).

## Solution

The form checks its fields with the browser's own constraint validation. Each field that fails is marked, with the
browser's message beside it, and focus moves to the first one; a mark clears as the visitor fixes the field. A sent
message replaces the form with the thanks message. A failed send shows a notice that's hard to miss, keeps everything
the visitor typed and gives them support@cd88direct.com. When Email Service throws, the Worker logs the error's code
and message, which Workers Logs keeps, and answers 502.

## User Stories

1. As a visitor, when I click Send with my name, email or message left out, I want each of those fields marked with a
   message beside it and focus on the first one, so that I know what to fill in.
2. As a visitor, when I type an email that isn't valid, including one with no dot after the @ such as
   `dana@acmebrokers`, I want the email field marked with the browser's message before anything is sent, so that I fix
   it instead of getting a failure.
3. As a visitor, when I fix a marked field, I want its mark to clear as I type, so that I can see it's fixed.
4. As a visitor, when my message is sent, I want the thanks message in place of the form, so that I can't miss that it
   went through.
5. As a visitor, when sending fails, I want a notice I can't miss that keeps what I typed and gives me
   support@cd88direct.com, so that I can try again or email instead.
6. As a visitor, when I double-click Send, I want one message sent, so that support doesn't get it twice.
7. As support, I want each message a visitor sends to arrive at support@cd88direct.com from website@cd88direct.com,
   with the visitor's email as its reply-to and their fields in the body, so that I can answer it.
8. As support, when Email Service refuses a send, I want the Worker to log the error's code and message and answer
   502, so that I can see in Workers Logs why a message didn't arrive.

App users are unaffected: `/privacy` and `/support` don't change.

## Implementation Decisions

- The form keeps `novalidate`, so the browser's own bubbles don't show. On Send the page runs `checkValidity` on Name,
  Work email and How can we help?, and shows each failing field's `validationMessage` beside it. The hand-written
  email regex and the "Please add your name, a work email and a message." line go. Organization and role stay
  optional.
- The email field gets a `pattern` holding the Worker's own rule (a dot after the @), so every address the browser
  passes, the Worker accepts. `type="email"` alone passes `dana@acmebrokers` (the HTML standard allows a domain with
  no dot; checked in Chromium 159), and the Worker answers it 422. The Worker's regex and the field's `pattern` are one
  rule kept in two places; the README says to change both together. In Chromium the field's message for a missing dot
  is "Please match the requested format."
- A marked field gets a soft red border and its message under it in the same red, tied to the field for screen
  readers. The red is new to the page, picked to meet contrast on the form's dark panel; gold stays the focus color, so
  a mark never looks like focus. After a Send, a marked field checks again as the visitor types, and its mark clears
  once it's valid.
- Sent: the form is replaced by "Thanks. We've got your message and will write back soon.", larger than the form's
  text, and focus moves to it.
- Failed (any answer other than 2xx, or a network error): the line under Send becomes a red-bordered notice, "That
  didn't go through. Please email support@cd88direct.com." with the address as a mailto link, and focus moves to it.
  Every field keeps what was typed, and Send works again.
- Send stays disabled while a post is in flight, as today, so a double-click posts once.
- The Worker wraps `env.EMAIL.send` in a try/catch. On a throw it logs one error line with the error's `code` and
  `message` and none of the visitor's fields, then answers 502. Email Service's errors carry a `code`, such as
  `E_SENDER_DOMAIN_NOT_AVAILABLE` for a domain that isn't onboarded. The endpoint's other answers don't change: 204
  sent (or the honeypot filled), 400 bad JSON, 405 not a POST, 422 missing or invalid fields. The page is the
  endpoint's only caller and ships with it, so the new status isn't hard to reverse and gets no ADR.
- Workers Logs is already on, with invocation logs, from the commit "Pin the Cloudflare account and turn on Workers
  logs" on master. This slice doesn't change the Wrangler config.
- Tests: a `test` script runs Node's built-in test runner, so no new dependency; the profile's Gates now list
  `pnpm test`. The repo's criteria name the critical path **Contact form reaches support**. The README's commands
  gain `pnpm test`, and its endpoint line gains the 502 and where its log is read.

## Test plan

| # | Scenario (what the actor does and sees) | Source | Test | Test lives in | How the test produces it |
|---|---|---|---|---|---|
| T1 | Dana posts her name, email and message; support gets one email, to support@cd88direct.com from website@cd88direct.com, reply-to Dana, her fields in the body, and the Worker answers 204 | story 7 | critical path: Contact form reaches support | `worker/index.test.js`, new (the repo has no tests yet), its first test | call the Worker's `fetch` with a POST and a fake `EMAIL` binding that records what it's given |
| T2 | Dana clicks Send with Name, Work email and How can we help? empty; each is marked with the browser's message, focus is on Name, and nothing is posted | story 1 | fix-only | none | run: `pnpm preview`, click Send on the empty form in a browser, check the marks, the focus and that no request went out |
| T3 | Dana types `dana@`, then `dana@acmebrokers`; each time the email field is marked with the browser's message and nothing is posted | story 2; documented: the HTML standard's valid email address allows a domain with no dot, Chromium 159 passes `dana@acmebrokers`, and the Worker answers it 422 | fix-only | none | run: the same page, each address in turn |
| T4 | Dana fixes a marked field; its mark clears as she types | story 3 | fix-only | none | run: the same page, after T2 |
| T5 | Dana sends a valid form; the thanks replaces the form and has focus | story 4 | fix-only | none | run: the same page; `wrangler dev`'s binding accepts the send |
| T6 | Sending fails; the red notice with the support link shows under Send and has focus, and every field keeps what she typed | story 5 | fix-only | none | run: the same page, with the preview server stopped before Send so the post fails |
| T7 | Dana double-clicks Send; one post goes out | story 6; produced by our code: the submit handler posts on every submit | fix-only | none | run: the same page, double-click Send and count the posts |
| T8 | Email Service throws; the Worker logs the error's code and message, none of Dana's fields, and answers 502 | story 8; observed: the deployed Worker failed at the send, 2026-12-18 | fix-only | `worker/index.test.js`, beside T1, deleted once green | call the Worker's `fetch` with an `EMAIL` binding whose `send` throws an Error with `code: "E_SENDER_DOMAIN_NOT_AVAILABLE"`, and capture `console.error` |

Probes dropped:

- **Lifecycle**: with JavaScript off, the form does a plain GET of the homepage, as today; that's a non-default
  setting.
- **Partial writes**, **Isolation**: nothing is stored, and nothing outlives a request.
- **Old data and old clients**: a page cached before this change treats a 502 like any other failure.
- **Config and permissions**: a missing or refused send binding throws like any other send failure (T8).
- **Dependencies**: Email Service failing is T8; nobody has seen a slow send, and Send would just stay on "Sending…".
- **Limits**: a name or message of only spaces passes `required` and gets the Worker's 422, so the failure notice; a
  message over the Worker's 5,000-character cap is cut silently. Neither has been seen, and the first takes doing it
  on purpose.
- **Secrets**: the log line holds Email Service's code and message, none of the visitor's fields. Workers Logs'
  invocation logs can keep the visitor's IP; the owner turned them on before this slice.
- **Assumptions**: none unverified. Email Service's thrown `code` is documented, and the browser messages were
  checked in Chromium 159.
- **Promises**: none broken; the README's endpoint line gets the 502.

## Out of Scope

- Onboarding cd88direct.com to Email Service, the likely cause of the deployed failure: a dashboard step for the owner.
- Deploying (`pnpm deploy`).
- A browser test of the page's side of the main path: it would need Playwright, a new dependency.
- The privacy policy and support page wording, and where the form's email goes or is sent from.
- A new local smoke scenario: `wrangler dev`'s email binding doesn't throw.

## Further Notes

- The Routes smoke run applies, since the slice touches the homepage and the Worker; a POST missing fields still
  answers 422.

## Progress

- Shape: done
- Build effort: medium
- Read: done
- TDD: done. T1 kept in `worker/index.test.js`; T8 red, then green, then deleted (fix-only); T2–T7 run by hand in
  Chromium on `pnpm preview`, and again by review in Chromium 159: marks, focus, "Please match the requested format." for `dana@acmebrokers`, marks
  clear as typed, thanks replaces the form with focus, failure notice with focus and fields kept (server stopped), a
  double-click posts once
- Tidy: done. The failure notice's class is `failed`, since the console mock's `.bad` pill style already took `.bad`;
  the thanks is a `div`, since `.slab p` restyled a `p`
- passed pnpm build bb4784c9d53c6e3c7fcc286b892448c0f134ce02
- passed pnpm test bb4784c9d53c6e3c7fcc286b892448c0f134ce02
- Smoke: done
- passed Routes bb4784c9d53c6e3c7fcc286b892448c0f134ce02
- Docs: done. README gains `pnpm test` and the endpoint's 502 and where its log is read; the profile's Gates already
  list `pnpm test`; `worker/index.test.js` is under `worker/`, which the Routes condition names; the backlog item
  closes at merge
- defect outside scope, for Merge's backlog: the profile's Stack **Stop**, `pkill -f "wrangler dev --port <port>"`,
  matches nothing, since the process runs as `wrangler.js dev --port <port>`; the server keeps running
- Review: council, one seat (Claude Fable, `claude-fable-5-2`, high, on T3), Build effort medium. Round 1: CHANGES 8/10
- F1 should README.md:13 the README says the endpoint's checks match the fields' `required`, but a spaces-only name
  passes `required` and the Worker answers 422 — fixed dd347e0 (doc: narrowed to the email regex and `pattern`)
- F2 nit src/pages/index.astro:763 after a failed send, a Send with a field left empty marks it but leaves the failure
  notice showing — declined (nit)
- F3 nit docs/specs/finish-contact-form.md:120 the ledger names Chromium 152 against the spec's 159 — fixed dd347e0 (doc)
- Review: done. Agreed: no blocker or should open; F1's fix is doc-only and starts no round
- handed back on c6f4e6f9cc254c04ae05d58865dfd1bacdce4b74
- user feedback: none; approved shipping, fast-forward, F2 kept as a backlog item
