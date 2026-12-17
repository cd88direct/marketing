import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  // privacy.html, not privacy/index.html, so /privacy is served without a redirect to /privacy/.
  build: { format: "file" },
});
