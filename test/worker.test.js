import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../worker/index.js";
import { assembleWave } from "../src/mix.js";

const origin = "https://private.example";
const image = readFileSync(
  new URL("../public/assets/textures/sky/partly-cloudy.jpg", import.meta.url),
);
const wave = assembleWave([new ArrayBuffer(24)]);
const identity = "oai-authenticated-user-id";
const jpeg = "image/jpeg";

class Bucket {
  files = new Map();
  async put(key, bytes, metadata) {
    this.files.set(key, { body: bytes.slice(), ...metadata });
  }
  async get(key) {
    return this.files.get(key) ?? null;
  }
  async delete(key) {
    this.files.delete(key);
  }
  async list({ prefix, cursor = 0 }) {
    // Force paging, even for a tiny album.
    const keys = [...this.files.keys()]
      .filter((key) => key.startsWith(prefix))
      .sort();
    return {
      objects: keys.slice(+cursor, +cursor + 1).map((key) => ({ key })),
      truncated: keys.length > +cursor + 1,
      cursor: String(+cursor + 1),
    };
  }
}

function client(bucket, user = "reader-a") {
  return async (path, method = "GET", body, headers = {}) => {
    const request = new Request(origin + "/api/" + path, {
      method,
      body,
      headers: { [identity]: user, Origin: origin, ...headers },
    });
    const response = await worker.fetch(request, { BUCKET: bucket });
    assert.equal(response.headers.get("Cache-Control"), "private, no-store");
    assert.equal(
      response.headers.get("Cross-Origin-Resource-Policy"),
      "same-origin",
    );
    assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), null);
    return response;
  };
}

test("only the gateway identity grants access to the API", async () => {
  const headers = { "X-User-ID": "reader-a", Authorization: "Bearer test" };
  const result = await worker.fetch(
    new Request(origin + "/api/album", { headers }),
    {},
  );
  assert.equal(result.status, 401);
  for (const badId of ["", "  ", "reader-a, reader-b"]) {
    const send = client(new Bucket(), badId);
    for (const method of ["GET", "PUT", "DELETE"]) {
      assert.equal((await send("photo/3", method)).status, 401);
    }
  }
});

test("tenants can independently create, read, replace and delete the same slot", async () => {
  const bucket = new Bucket();
  const a = client(bucket);
  const b = client(bucket, "reader-b");
  const caption = encodeURIComponent("The last cup of tea · آخرین فنجان چای");
  const headers = { "Content-Type": jpeg, "X-Caption": caption };
  assert.equal((await a("photo/23", "PUT", image, headers)).status, 204);
  const [key] = bucket.files.keys();
  assert.match(key, /^album\/v1\/[a-f0-9]{64}\/photo\/23$/);
  assert.deepEqual(bucket.files.get(key).customMetadata, { caption });
  assert.equal((await b("photo/23")).status, 404);
  assert.deepEqual(await (await b("album")).json(), {
    photos: [],
    tapes: [],
    voices: [],
  });
  assert.equal(
    (await b("photo/23", "PUT", image, { "Content-Type": jpeg })).status,
    204,
  );
  assert.equal((await b("photo/23")).headers.get("X-Caption"), null);
  assert.equal((await b("photo/23", "DELETE")).status, 204);
  assert.equal((await b("photo/23")).status, 404);
  const response = await a("photo/23");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Content-Type"), jpeg);
  assert.equal(response.headers.get("X-Caption"), caption);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), image);
  assert.equal(
    (await a("photo/23", "PUT", image, { "Content-Type": jpeg })).status,
    204,
  );
  assert.equal((await a("photo/23")).headers.get("X-Caption"), null);
  assert.equal((await a("photo/23", "DELETE")).status, 204);
  assert.equal(bucket.files.size, 0);
});

test("list all pages in numeric order, play a WAV, then remove it", async () => {
  const bucket = new Bucket();
  const send = client(bucket);
  for (const i of [12, 2, 0]) {
    assert.equal(
      (await send("photo/" + i, "PUT", image, { "Content-Type": jpeg })).status,
      204,
    );
  }
  for (const i of [5, 0])
    assert.equal((await send("tape/" + i, "PUT", wave)).status, 204);
  const tape = await send("tape/5");
  assert.equal(tape.headers.get("Content-Type"), "audio/wav");
  assert.equal(tape.headers.get("X-Caption"), null);
  assert.deepEqual(await tape.arrayBuffer(), await wave.arrayBuffer());
  assert.deepEqual(await (await send("album")).json(), {
    photos: [0, 2, 12],
    tapes: [0, 5],
    voices: [],
  });
  assert.deepEqual(await (await client(bucket, "reader-b")("album")).json(), {
    photos: [],
    tapes: [],
    voices: [],
  });
  assert.equal((await send("tape/5", "DELETE")).status, 204);
  assert.deepEqual(await (await send("album")).json(), {
    photos: [0, 2, 12],
    tapes: [0],
    voices: [],
  });
});

test("voice corrections are separate from tapes and private to each reader", async () => {
  const bucket = new Bucket();
  const a = client(bucket);
  const b = client(bucket, "reader-b");
  for (const id of [1215, 12, 0, 951]) {
    assert.equal((await a("voice/" + id, "PUT", wave)).status, 204);
  }
  assert.equal((await a("tape/0")).status, 404);
  assert.equal((await b("voice/1215")).status, 404);
  assert.deepEqual((await (await b("album")).json()).voices, []);
  assert.equal((await b("voice/1215", "DELETE")).status, 204);
  const clip = await a("voice/1215");
  assert.equal(clip.status, 200);
  assert.equal(clip.headers.get("Content-Type"), "audio/wav");
  assert.deepEqual(await clip.arrayBuffer(), await wave.arrayBuffer());
  assert.deepEqual(await (await a("album")).json(), {
    photos: [],
    tapes: [],
    voices: [0, 12, 951, 1215],
  });
  assert.equal((await a("voice/1215", "DELETE")).status, 204);
  assert.equal((await a("voice/1215")).status, 404);
  assert.deepEqual((await (await a("album")).json()).voices, [0, 12, 951]);
});

test("voice slots require canonical line IDs and WAV uploads of at most 2 MiB", async () => {
  const send = client(new Bucket());
  for (const id of [
    "",
    "001",
    "1.0",
    "1e3",
    "2/",
    "7.wav",
    "%31",
    "-1",
    "1558",
    "99999",
  ]) {
    assert.equal((await send("voice/" + id, "PUT", wave)).status, 404, id);
  }
  const path = "voice/555";
  const limit = 2 * 1024 * 1024;
  const wavHeader = { "Content-Type": "audio/wav" };
  assert.equal(
    (await send(path, "PUT", image, { "Content-Type": jpeg })).status,
    415,
  );
  assert.equal((await send(path, "PUT", image, wavHeader)).status, 415);
  assert.equal(
    (await send(path, "PUT", wave, { "X-Caption": "bad" })).status,
    400,
  );
  const max = assembleWave([new ArrayBuffer(limit - 44)]);
  assert.equal((await send(path, "PUT", max)).status, 204);
  assert.equal(
    (await send(path, "PUT", new Uint8Array(limit + 1), wavHeader)).status,
    413,
  );
  assert.equal((await (await send(path)).arrayBuffer()).byteLength, limit);
});

test("writes need a same-origin browser request", async () => {
  const bucket = new Bucket();
  const send = client(bucket);
  for (const method of ["PUT", "DELETE"]) {
    const request = new Request(origin + "/api/photo/2", {
      method,
      headers: { [identity]: "reader" },
    });
    assert.equal((await worker.fetch(request, { BUCKET: bucket })).status, 403);
    for (const headers of [
      { Origin: "null" },
      { Origin: origin + ".example" },
      { "Sec-Fetch-Site": "cross-site" },
    ]) {
      assert.equal(
        (await send("photo/2", method, undefined, headers)).status,
        403,
      );
    }
  }
  assert.equal(bucket.files.size, 0);
});

test("compare the full Origin to request.url, ignoring forwarded host headers", async () => {
  const send = client(new Bucket());
  const valid = { "Content-Type": jpeg, "Sec-Fetch-Site": "same-origin" };
  assert.equal((await send("photo/3", "PUT", image, valid)).status, 204);
  for (const other of [
    "http://private.example",
    "https://private.example:9443",
    "https://other.example",
  ]) {
    const headers = {
      ...valid,
      Origin: other,
      "X-Forwarded-Host": new URL(other).host,
    };
    assert.equal(
      (await send("photo/3", "DELETE", undefined, headers)).status,
      403,
    );
  }
  assert.equal((await send("photo/3")).status, 200);
});

test("strict API routes and method allowlists, static assets fall through", async () => {
  const send = client(new Bucket());
  for (const path of [
    "",
    "album/",
    "photos/0",
    "photo/-1",
    "photo/01",
    "photo/24",
    "tape/6",
    "tape/2/",
    "tape/1.jpg",
    "photo/%31",
  ]) {
    assert.equal((await send(path)).status, 404, path);
  }
  assert.equal((await send("album", "DELETE")).status, 405);
  assert.equal((await send("tape/1", "POST")).status, 405);
  const page = new Request(origin + "/");
  assert.equal((await worker.fetch(page, {})).status, 404);
  const ASSETS = { fetch: () => new Response("static page") };
  assert.equal(
    await (await worker.fetch(page, { ASSETS })).text(),
    "static page",
  );
});

test("refuse wrong media, missing data, invalid captions and oversize uploads", async () => {
  const bucket = new Bucket();
  const send = client(bucket);
  const photo = { "Content-Type": jpeg };
  assert.equal((await send("photo/1", "PUT", wave)).status, 415);
  assert.equal((await send("photo/1", "PUT", "fake", photo)).status, 415);
  assert.equal((await send("photo/1", "PUT", null, photo)).status, 400);
  assert.equal(
    (await send("tape/0", "PUT", image, { "Content-Type": "audio/wav" }))
      .status,
    415,
  );
  assert.equal(
    (await send("tape/0", "PUT", wave, { "X-Caption": "no" })).status,
    400,
  );
  for (const caption of [
    "%%",
    "%E2",
    "%00",
    "unescaped space",
    "a".repeat(501),
    encodeURIComponent("چ".repeat(316) + "abcde"),
  ]) {
    assert.equal(
      (await send("photo/1", "PUT", image, { ...photo, "X-Caption": caption }))
        .status,
      400,
    );
  }
  const max = encodeURIComponent("چ".repeat(316) + "abcd");
  assert.equal(max.length, 1900);
  assert.equal(
    (
      await send("photo/1", "PUT", image, {
        ...photo,
        "X-Caption": "a".repeat(500),
      })
    ).status,
    204,
  );
  assert.equal(
    (await send("photo/1", "PUT", image, { ...photo, "X-Caption": max }))
      .status,
    204,
  );
  assert.equal(
    (
      await send("photo/1", "PUT", image, {
        ...photo,
        "Content-Length": "3000000",
      })
    ).status,
    413,
  );
  assert.equal(
    (await send("photo/1", "PUT", image, { ...photo, "Content-Length": "1" }))
      .status,
    400,
  );
  assert.equal(
    (await send("photo/1", "PUT", new Uint8Array(2 * 1024 * 1024 + 1), photo))
      .status,
    413,
  );
  assert.equal(
    (
      await send("tape/1", "PUT", new Uint8Array(12 * 1024 * 1024 + 1), {
        "Content-Type": "audio/wav",
      })
    ).status,
    413,
  );
  assert.equal((await send("photo/1")).headers.get("X-Caption"), max);
  assert.equal(bucket.files.size, 1);
});

test("missing or failing storage returns a generic private error", async () => {
  const broken = {
    async get() {
      throw Error("private details");
    },
  };
  for (const storage of [undefined, broken]) {
    const response = await client(storage)("tape/2");
    assert.equal(response.status, 503);
    assert.equal(await response.text(), "");
  }
});
