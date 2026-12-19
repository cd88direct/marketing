import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  output: "static",
  // privacy.html, not privacy/index.html, so /privacy is served without a redirect to /privacy/.
  build: { format: "file" },
  vite: { plugins: [tailwindcss()] },
});
