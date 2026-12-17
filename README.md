# CD88 Direct marketing site

Static site on Cloudflare Workers (static assets, no build step). Pages live in `public/`. The only code that runs on
the server is `src/worker.js`, which handles `/api/contact`.

- `/` — home
- `/support` — support URL for App Store / Play
- `/privacy` — privacy policy URL (account deletion section at `/privacy#deletion`)
- `POST /api/contact` — the homepage contact form; emails support@cd88direct.com from website@cd88direct.com
  through Cloudflare Email Service. `wrangler dev` doesn't deliver mail locally.

```sh
pnpm install
pnpm dev      # http://localhost:8787
pnpm deploy   # needs `wrangler login` first
```
