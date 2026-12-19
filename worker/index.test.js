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
  role: "A broker",
  message: "We'd like a demo for our next pay period.",
  website: "",
};

test("a visitor's message reaches support, with their email as reply-to", async () => {
  const sent = [];
  const res = await worker.fetch(post(dana), { EMAIL: { send: async m => sent.push(m) } });

  assert.equal(res.status, 204);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "support@cd88direct.com");
  assert.equal(sent[0].from, "website@cd88direct.com");
  assert.equal(sent[0].replyTo, "dana@acmebrokers.com");
  for (const value of ["Dana Reyes", "dana@acmebrokers.com", "Acme Brokers", "A broker", "We'd like a demo for our next pay period."]) {
    assert.ok(sent[0].text.includes(value), `body has ${value}`);
  }
});
