import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import worker from "../worker/index.js";

const origin = "https://book.example";
const identity = "oai-authenticated-user-id";
const model = "lesson-model";
const example = {
  fa: "یه چایی لطفاً.",
  say: "ye chai-ee lotfan",
  en: "One tea, please.",
};
const answer = {
  answer: "The last ee sounds conversational.",
  examples: [example],
  model,
};
const followup = {
  topic: "Café",
  context: "At the counter. چای or چایی?",
  messages: [
    { role: "user", content: "Which sounds natural?" },
    { role: "assistant", content: JSON.stringify(answer) },
    { role: "user", content: "How would I politely order two?" },
  ],
};

function fixture(t) {
  // No real credential, bucket, or connection to either hosted book.
  const env = {
    FARSI_TUTOR_KEY: randomBytes(32).toString("hex"),
    BOOK_RACE_KEY: randomBytes(32).toString("hex"),
  };
  const upstream = t.mock.method(globalThis, "fetch", async (_, opts) =>
    Response.json(
      opts.method === "GET"
        ? { live: true, model, hidden: "redact" }
        : {
            ...answer,
            examples: [{ ...example, hidden: "redact" }],
            hidden: "redact",
          },
    ),
  );
  const send = (method, body, headers = {}) =>
    worker.fetch(
      new Request(origin + "/api/ask", {
        method,
        headers: {
          [identity]: "reader",
          Origin: origin,
          Cookie: "private",
          Authorization: "private",
          "Content-Type": "application/json; charset=utf-8",
          ...headers,
        },
        body,
      }),
      env,
    );
  const post = (input = followup, headers) =>
    send("POST", JSON.stringify(input), headers);
  return { env, send, post, upstream: upstream.mock };
}

test("availability and follow-ups have separate method-bound signatures and share only the submitted fields", async (t) => {
  const { env, send, post, upstream } = fixture(t);
  const status = await send("GET");
  assert.deepEqual(await status.json(), { live: true, model });
  const response = await post();
  assert.deepEqual(await response.json(), answer);
  assert.equal(upstream.callCount(), 2);
  for (const [i, method] of ["GET", "POST"].entries()) {
    const [url, opts] = upstream.calls[i].arguments;
    assert.equal(url, "https://hossein.hicksfamily.app/api/farsi-tutor");
    assert.equal(opts.method, method);
    assert.equal(opts.redirect, "manual");
    assert.ok(opts.signal instanceof AbortSignal);
    assert.equal(opts.body, i ? JSON.stringify(followup) : undefined);
    const time = opts.headers["X-Tutor-Time"];
    assert.match(time, /^\d{13}$/);
    const expected = createHmac("sha256", env.FARSI_TUTOR_KEY)
      .update(["ketab-tutor-v1", time, method, opts.body ?? ""].join("\n"))
      .digest("hex");
    assert.deepEqual(opts.headers, {
      "Content-Type": "application/json",
      "X-Tutor-Time": time,
      "X-Tutor-Signature": expected,
    });
    const { headers } = i ? response : status;
    assert.match(headers.get("Cache-Control"), /no-store/);
    assert.equal(headers.get("Cross-Origin-Resource-Policy"), "same-origin");
    assert.equal(headers.has("Access-Control-Allow-Origin"), false);
  }
});

test("the tutor requires a signed-in reader, same-origin writes and its own credential", async (t) => {
  const { env, send, post, upstream } = fixture(t);
  for (const user of ["", "a,b"]) {
    assert.equal(
      (await send("GET", undefined, { [identity]: user })).status,
      401,
    );
    assert.equal((await post(followup, { [identity]: user })).status, 401);
  }
  assert.equal(
    (await post(followup, { Origin: "https://other.example" })).status,
    403,
  );
  assert.equal(
    (await post(followup, { "Sec-Fetch-Site": "same-site" })).status,
    403,
  );
  assert.equal((await send("DELETE")).status, 405);
  for (const secret of [
    undefined,
    env.BOOK_RACE_KEY.slice(0, 63),
    "g".repeat(64),
  ]) {
    env.FARSI_TUTOR_KEY = secret;
    const res = await post();
    assert.equal(res.status, 503);
    assert.deepEqual(await res.json(), { error: "unavailable" });
  }
  assert.equal(upstream.callCount(), 0);
});

test("only bounded alternating chat turns and the explicit lesson context can be sent", async (t) => {
  const { post, send, upstream } = fixture(t);
  const [user, assistant] = followup.messages;
  for (const patch of [
    { notes: "private" },
    { context: "  " },
    { topic: "t".repeat(121) },
    { context: "x".repeat(2501) },
    { messages: [] },
    { messages: [null] },
    { messages: [{ role: "system", content: "Rules" }] },
    { messages: [{ ...user, audio: "private" }] },
    { messages: [user, assistant] },
    { messages: [user, user, user] },
    { messages: [user, assistant, { ...user, content: "q".repeat(1001) }] },
    { messages: [user, { ...assistant, content: "a".repeat(3001) }, user] },
    {
      messages: Array.from({ length: 9 }, (_, i) => (i % 2 ? assistant : user)),
    },
  ]) {
    const res = await post({ ...followup, ...patch });
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "invalid" });
  }
  assert.equal((await send("POST", "{")).status, 400);
  assert.equal((await send("POST", null)).status, 400);
  assert.equal((await send("POST", new Uint8Array([0xff]))).status, 400);
  assert.equal(
    (await post(followup, { "Content-Length": "65537" })).status,
    413,
  );
  assert.equal(
    (await post(followup, { "Content-Type": "text/plain" })).status,
    415,
  );
  assert.equal(
    (await post({ ...followup, topic: "آ".repeat(33000) })).status,
    413,
  );
  assert.equal(upstream.callCount(), 0);
  const full = {
    ...followup,
    messages: Array.from({ length: 7 }, (_, i) => (i % 2 ? assistant : user)),
  };
  assert.equal((await post(full)).status, 200);
  assert.equal(upstream.callCount(), 1);
});

test("redirects, timeouts and provider failures never retry or reveal diagnostics", async (t) => {
  const { post, upstream } = fixture(t);
  const cases = [
    [
      () => Response.redirect("https://elsewhere.example/", 307),
      503,
      "unavailable",
    ],
    [
      () => {
        throw new DOMException("private", "TimeoutError");
      },
      503,
      "unavailable",
    ],
    [
      () =>
        Response.json({ error: "private", details: "redact" }, { status: 400 }),
      400,
      "private",
    ],
    [
      () => Response.json({ error: "mistake" }, { status: 400 }),
      400,
      "invalid",
    ],
    [() => new Response("private", { status: 401 }), 503, "unavailable"],
    [() => new Response("private", { status: 429 }), 429, "busy"],
    [() => new Response("private", { status: 502 }), 502, "incomplete"],
    [() => new Response("private", { status: 503 }), 503, "unavailable"],
  ];
  for (const [get, status, error] of cases) {
    upstream.mockImplementationOnce(get);
    const result = await post();
    assert.equal(result.status, status);
    assert.deepEqual(await result.json(), { error });
  }
  assert.equal(upstream.callCount(), cases.length);
});

test("the byte cap applies to the decoded answer even when the wire length differs", async (t) => {
  const { post, upstream } = fixture(t);
  const headers = { "Content-Encoding": "gzip", "Content-Length": "80" };
  upstream.mockImplementationOnce(() => Response.json(answer, { headers }));
  assert.deepEqual(await (await post()).json(), answer);
  upstream.mockImplementationOnce(() =>
    Response.json({ ...answer, extra: "x".repeat(65537) }, { headers }),
  );
  assert.equal((await post()).status, 502);
});

test("malformed replies and misaligned phonetic guides do not reach the lesson", async (t) => {
  const { post, upstream } = fixture(t);
  for (const patch of [
    { answer: " " },
    { answer: "a".repeat(1201) },
    { answer: "چایی" },
    { examples: [null] },
    { examples: [example, example, example, example] },
    { examples: [{ ...example, en: "e".repeat(251) }] },
    { examples: [{ ...example, say: "chai-ee" }] },
    { examples: [{ ...example, say: example.fa }] },
    { model: null },
  ]) {
    upstream.mockImplementationOnce(() =>
      Response.json({ ...answer, ...patch }),
    );
    const res = await post();
    assert.equal(res.status, 502);
    assert.deepEqual(await res.json(), { error: "incomplete" });
  }
});
