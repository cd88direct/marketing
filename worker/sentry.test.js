import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./index.js";
import { scrubEvent, sentryOptions } from "./sentry.js";

// Its own file: once a request without a DSN runs in the process, the SDK sends nothing for later ones, and Node runs
// each test file in its own process. A deployed Worker always has the DSN.

const dana = {
  name: "Dana Reyes",
  email: "dana@acmebrokers.com",
  organization: "Acme Brokers",
  role: "Broker",
  message: "We'd like a demo for our next pay period.",
  website: "",
};

test("an event keeps only the method and path of the request", () => {
  const event = scrubEvent({
    message: "Contact send failed",
    request: {
      method: "POST",
      url: "https://cd88direct.com/api/contact?email=dana@acmebrokers.com",
      data: '{"name":"Dana Reyes"}',
      headers: { cookie: "a=b" },
    },
    user: { email: "dana@acmebrokers.com" },
    breadcrumbs: [{ message: "Dana Reyes" }],
  });

  assert.deepEqual(event, {
    message: "Contact send failed",
    request: { method: "POST", url: "https://cd88direct.com/api/contact" },
    user: undefined,
    breadcrumbs: undefined,
  });
});

test("Sentry stays off without a DSN", () => {
  assert.equal(sentryOptions({}), undefined);
});

test("a failed send reaches Sentry without the visitor's fields", async t => {
  const envelopes = [];
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    envelopes.push(String(init.body));
    return new Response("{}");
  });
  const waits = [];
  const send = async () => {
    throw Object.assign(new Error("Sender domain not verified"), { code: "E_SENDER_DOMAIN" });
  };
  const req = new Request("https://cd88direct.com/api/contact?ref=ad", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(dana),
  });
  req.headers.set("cookie", "session=1");

  const res = await worker.fetch(req, { SENTRY_DSN: "https://key@o1.ingest.sentry.io/1", EMAIL: { send } }, {
    waitUntil: p => waits.push(p),
    passThroughOnException() {},
  });
  // The SDK hands its flush to waitUntil a few ticks after the response body is read.
  await res.text();
  for (let i = 0; i < 100 && !waits.length; i++) await new Promise(r => setImmediate(r));
  await Promise.all(waits);

  assert.equal(res.status, 502);
  assert.equal(envelopes.length, 1);
  assert.ok(envelopes[0].includes("Sender domain not verified"));
  assert.ok(envelopes[0].includes("E_SENDER_DOMAIN"));
  for (const value of [dana.name, dana.email, dana.organization, dana.message, "session=1", "ref=ad"]) {
    assert.ok(!envelopes[0].includes(value), `envelope leaks ${value}`);
  }
});
