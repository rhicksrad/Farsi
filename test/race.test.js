import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import worker from "../worker/index.js";

const origin = "https://book.example";
function setup(t) {
  const files = new Map(),
    sent = [];
  const secret = randomBytes(32).toString("hex");
  const env = {
    BOOK_RACE_KEY: secret,
    BOOK_RACE_URL: "https://other.example/api/race/sync",
    BUCKET: {
      async get(k) {
        return files.get(k);
      },
      async put(k, text, { onlyIf }) {
        if (onlyIf.etagMatches !== files.get(k)?.etag) return null;
        const obj = {
          etag: crypto.randomUUID(),
          json: async () => JSON.parse(text),
        };
        files.set(k, obj);
        return obj;
      },
    },
  };
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    const stamp = opts.headers["X-Race-Time"];
    const signature = createHmac("sha256", secret)
      .update(stamp + "." + opts.body)
      .digest("hex");
    sent.push({
      url,
      opts,
      signed: signature === opts.headers["X-Race-Signature"],
    });
    return Response.json({
      ryan: JSON.parse(opts.body).ryan,
      hossein: 17,
      total: 120,
      other: "redact",
    });
  });
  const post = (body, user = "reader", headers = {}) =>
    worker.fetch(
      new Request(origin + "/api/race", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin,
          "oai-authenticated-user-id": user,
          ...headers,
        },
        body: JSON.stringify(body),
      }),
      env,
    );
  return { env, sent, post };
}
test("only a signed aggregate crosses to the other book, never individual IDs or private content", async (t) => {
  const { post, sent } = setup(t);
  const res = await post({ done: [0, 4, 4] });
  assert.match(res.headers.get("cache-control"), /no-store/);
  assert.deepEqual(await res.json(), {
    done: [0, 4],
    ryan: 2,
    hossein: 17,
    total: 120,
  });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].opts.body, '{"ryan":2}');
  assert.equal(sent[0].opts.redirect, "manual");
  assert.ok(sent[0].signed);
});
test("finished lessons merge across devices even if concurrent, and stay separate per account", async (t) => {
  const { post } = setup(t);
  await Promise.all([post({ done: [4, 9] }), post({ done: [44, 9] })]);
  assert.deepEqual((await (await post({ done: [] })).json()).done, [4, 9, 44]);
  assert.deepEqual(
    (await (await post({ done: [] }, "another")).json()).done,
    [],
  );
});
test("bad input and missing authentication cannot reach either book's standings", async (t) => {
  const { post, sent } = setup(t);
  assert.equal((await post({ done: [] }, "")).status, 401);
  assert.equal(
    (await post({ done: [] }, "A", { origin: "https://other.example" })).status,
    403,
  );
  for (const body of [
    { done: [120] },
    { done: ["1"] },
    { done: [-1] },
    { done: [3.5] },
    { done: [], notes: "oops" },
    null,
  ])
    assert.equal((await post(body)).status, 400);
  assert.equal((await post({ done: Array(700).fill(1) })).status, 413);
  assert.equal(sent.length, 0);
});
test("when the other book is offline, completions persist without inventing a score", async (t) => {
  const { env, post, sent } = setup(t);
  const key = env.BOOK_RACE_KEY;
  delete env.BOOK_RACE_KEY;
  assert.deepEqual(await (await post({ done: [119] })).json(), {
    done: [119],
    ryan: 1,
    hossein: null,
    total: 120,
  });
  assert.equal(sent.length, 0);
  env.BOOK_RACE_KEY = key;
  assert.equal((await (await post({ done: [] })).json()).ryan, 1);
});

test("a second signed route recovers from a failed edge request without forwarding lesson IDs", async (t) => {
  const { env, post, sent } = setup(t);
  env.BOOK_RACE_ALTERNATE = "https://alias.example/api/race/sync";
  const log = t.mock.method(console, "warn", () => {});
  globalThis.fetch.mock.mockImplementationOnce(
    async () => new Response("unavailable", { status: 502 }),
  );
  assert.deepEqual(await (await post({ done: [45, 47] })).json(), {
    done: [45, 47],
    ryan: 2,
    hossein: 17,
    total: 120,
  });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].url, env.BOOK_RACE_ALTERNATE);
  assert.equal(sent[0].opts.body, '{"ryan":2}');
  assert.ok(sent[0].signed);
  assert.deepEqual(log.mock.calls[0].arguments, [
    "Standings route",
    1,
    "Sync status 502",
  ]);
  await post({ done: [] });
  assert.equal(sent.length, 2);
  assert.equal(sent[1].url, env.BOOK_RACE_URL);
});

test("redirects cannot forward a signed score or invent standings", async (t) => {
  const { post } = setup(t);
  t.mock.method(console, "warn", () => {});
  globalThis.fetch.mock.mockImplementationOnce(async () =>
    Response.redirect("https://redirect.example/other", 307),
  );
  const data = await (await post({ done: [0, 1] })).json();
  assert.equal(data.hossein, null);
  assert.equal(data.ryan, 2);
  assert.equal(globalThis.fetch.mock.calls.length, 1);
  assert.equal(globalThis.fetch.mock.calls[0].arguments[1].redirect, "manual");
});
