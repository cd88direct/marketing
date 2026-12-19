#!/bin/sh
# Builds and deploys, and uploads the Worker's source maps to Sentry, so stack traces read as worker/*.js. Needs
# `wrangler login` and `sentry auth login` (or SENTRY_AUTH_TOKEN).
set -eu
release=$(sentry release propose-version 2>/dev/null)
out=.wrangler/deploy

astro build
rm -rf "$out"
# Bundle first, so the debug IDs that tie each frame to its map are in the code that ships.
wrangler deploy --dry-run --outdir "$out"
sentry sourcemap inject "$out"
wrangler deploy "$out/index.js" --no-bundle --upload-source-maps --var "SENTRY_RELEASE:$release"
sentry release create "cd88direct/$release" --project marketing
SENTRY_PROJECT=cd88direct/marketing sentry sourcemap upload "$out" --release "$release"
