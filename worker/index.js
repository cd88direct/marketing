// Serves the static site and sends the homepage contact form to hello@cd88direct.com. While the MAINTENANCE secret
// is set (any non-empty value), / shows the maintenance page; /privacy and /support stay up.
import * as Sentry from "@sentry/cloudflare";
import { sentryOptions } from "./sentry.js";

const TO = "hello@cd88direct.com";
const FROM = "website@cd88direct.com";
const ROLES = ["Third Party Admin", "Broker", "Provider", "Other"];

export default Sentry.withSentry(sentryOptions, {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/" && env.MAINTENANCE) return env.ASSETS.fetch(new Request(new URL("/maintenance", url), request));
    if (url.pathname !== "/api/contact") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

    let body;
    try {
      body = await request.json();
    } catch {
      return new Response("Bad request", { status: 400 });
    }
    const field = (k, max) => String(body?.[k] ?? "").trim().slice(0, max);
    const name = field("name", 120);
    const email = field("email", 200);
    const organization = field("organization", 200);
    const role = ROLES.includes(body?.role) ? body.role : "Not given";
    const message = field("message", 5000);

    // Bots fill the hidden field; tell them it worked and drop the message.
    if (field("website", 200)) return new Response(null, { status: 204 });
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
      return new Response("Missing name, email or message", { status: 422 });
    }

    try {
      await env.EMAIL.send({
        to: TO,
        from: FROM,
        replyTo: email,
        subject: `Website: ${name}${organization ? ` (${organization})` : ""}`,
        text: `Name: ${name}\nEmail: ${email}\nOrganization: ${organization || "Not given"}\nThey are: ${role}\n\n${message}\n`,
      });
    } catch (err) {
      // Sentry keeps this; the visitor's fields stay out of it (worker/sentry.js).
      Sentry.captureException(err, { tags: { emailCode: err?.code } });
      return new Response("Send failed", { status: 502 });
    }
    return new Response(null, { status: 204 });
  },
});
