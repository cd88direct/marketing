# CD88 Direct marketing site

Static site built with [Astro](https://astro.build) and served by Cloudflare Workers. Astro builds plain HTML into
`dist/`, which the Worker serves as static assets. The only code that runs on the server is `worker/index.js`, which
handles `/api/contact`.

- `/` — home (`src/pages/index.astro`); for now an under construction cover linking to Privacy, Support and
  hello@cd88direct.com. The full homepage, with its contact form and theme switch, is
  `src/pages/index.astro` at 01b46c4 on master; `git checkout 01b46c4 -- src/pages/index.astro` restores it.
- `/support` — support URL for App Store / Play
- `/privacy` — privacy policy URL (account deletion section at `/privacy#deletion`)
- `POST /api/contact` — the homepage contact form (not on the site while the cover is up); emails support@cd88direct.com from website@cd88direct.com
  through Cloudflare Email Service. `wrangler dev` doesn't deliver mail locally. When Email Service refuses a send, it
  answers 502 and reports the error, with Email Service's code as the `emailCode` tag, to Sentry. The Worker's email
  regex and the email field's `pattern` are one rule, so change both together.

Errors go to the `marketing` Sentry project (`worker/sentry.js`), and only the request's method and path go with them:
no query, headers, body or visitor fields, and the project is set to drop IP addresses. Sentry is off without the `SENTRY_DSN` secret, so local runs and tests send
nothing; set it on the deployed Worker with `wrangler secret put SENTRY_DSN`, or put it in `.dev.vars` to try Sentry
from `pnpm preview`. `pnpm deploy` tags each deploy's errors with its commit as the release, and uploads the Worker's
source maps under it so stack traces show `worker/*.js`.

Pages live in `src/pages/`. `src/layouts/Base.astro` holds the shared `<head>`; `src/layouts/Document.astro` is the
header and layout for plain pages like privacy and support. Files in `public/` are copied as they are.

The homepage is styled with Tailwind, through its Vite plugin. Its theme (colours light and dark, fonts, breakpoints,
animations) is `src/styles/global.css`, which only the homepage loads for now; the plain pages keep
`src/styles/document.css`. The full homepage's sun/moon button switches between light and dark and keeps the
choice in the browser (`localStorage` key `theme`); a script in `Base.astro`'s `<head>` applies it before a page
paints, so every page opens in it.

```sh
pnpm install
pnpm dev      # Astro only, http://localhost:4321 (the contact form won't work here)
pnpm preview  # builds, then runs the site and the Worker together, http://localhost:8787
pnpm test     # the Worker's tests, with Node's test runner
pnpm deploy   # builds, deploys and uploads source maps to Sentry; needs `wrangler login` and `sentry auth login`
```
