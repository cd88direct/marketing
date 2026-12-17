# CD88 Direct marketing site

Static site on Cloudflare Workers (static assets, no build step). Pages live in `public/`.

- `/` — home
- `/support` — support URL for App Store / Play
- `/privacy` — privacy policy URL (account deletion section at `/privacy#deletion`)

```sh
pnpm install
pnpm dev      # http://localhost:8787
pnpm deploy   # needs `wrangler login` first
```
