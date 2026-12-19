# CD88 Direct marketing site

Static site built with [Astro](https://astro.build) and served by Cloudflare Workers. Astro builds plain HTML into
`dist/`, which the Worker serves as static assets. The only code that runs on the server is `worker/index.js`, which
handles `/api/contact`.

- `/` — home (`src/pages/index.astro`)
- `/support` — support URL for App Store / Play
- `/privacy` — privacy policy URL (account deletion section at `/privacy#deletion`)
- `POST /api/contact` — the homepage contact form; emails support@cd88direct.com from website@cd88direct.com
  through Cloudflare Email Service. `wrangler dev` doesn't deliver mail locally. When Email Service refuses a send, it
  answers 502 and logs the error's code and message, which Workers Logs keeps (the Worker's Logs tab in the Cloudflare
  dashboard). The Worker's email regex and the email field's `pattern` are one rule, so change both together.

Pages live in `src/pages/`. `src/layouts/Base.astro` holds the shared `<head>`; `src/layouts/Document.astro` is the
header and layout for plain pages like privacy and support. Files in `public/` are copied as they are.

```sh
pnpm install
pnpm dev      # Astro only, http://localhost:4321 (the contact form won't work here)
pnpm preview  # builds, then runs the site and the Worker together, http://localhost:8787
pnpm test     # the Worker's tests, with Node's test runner
pnpm deploy   # builds and deploys; needs `wrangler login` first
```
