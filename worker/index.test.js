import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./index.js";

const post = body =>
  new Request("https://cd88direct.com/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

const dana = {
  name: "Dana Reyes",
  email: "dana@acmebrokers.com",
  organization: "Acme Brokers",
  role: "Broker",
  message: "We'd like a demo for our next pay period.",
  website: "",
};

test("a visitor's message reaches support, with their email as reply-to", async () => {
  const sent = [];
  const res = await worker.fetch(post(dana), { EMAIL: { send: async m => sent.push(m) } });

  assert.equal(res.status, 204);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "hello@cd88direct.com");
  assert.equal(sent[0].from, "website@cd88direct.com");
  assert.equal(sent[0].replyTo, "dana@acmebrokers.com");
  for (const value of ["Dana Reyes", "dana@acmebrokers.com", "Acme Brokers", "Broker", "We'd like a demo for our next pay period."]) {
    assert.ok(sent[0].text.includes(value), `body has ${value}`);
  }
});

// Stands in for the ASSETS binding: answers with the path it was asked for.
const assets = { fetch: async req => new Response(new URL(req.url).pathname) };
const get = path => worker.fetch(new Request(`https://cd88direct.com${path}`), { ASSETS: assets, MAINTENANCE: "on" });

test("with MAINTENANCE set, the homepage shows the maintenance page", async () => {
  assert.equal(await (await get("/")).text(), "/maintenance");
});

test("with MAINTENANCE set, privacy and support stay up", async () => {
  assert.equal(await (await get("/privacy")).text(), "/privacy");
  assert.equal(await (await get("/support")).text(), "/support");
});

test("without MAINTENANCE, the homepage is the homepage", async () => {
  const res = await worker.fetch(new Request("https://cd88direct.com/"), { ASSETS: assets });
  assert.equal(await res.text(), "/");
});
