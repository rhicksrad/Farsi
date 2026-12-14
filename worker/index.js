// Only deploy behind the private Sites gateway. It authenticates the reader
// and replaces any client-supplied identity header before the Worker runs.
const media = {
  photo: { count: 24, type: "image/jpeg", limit: 2 * 1024 * 1024 },
  tape: { count: 6, type: "audio/wav", limit: 12 * 1024 * 1024 },
  voice: { count: 1558, type: "audio/wav", limit: 2 * 1024 * 1024 },
};

function reply(status, body = null, headers = {}) {
  return new Response(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      "Referrer-Policy": "no-referrer",
      ...headers,
    },
  });
}

async function namespace(user) {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(user),
  );
  const id = Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  return `album/v1/${id}/`;
}

function slot(path) {
  const match = /^(photo|tape|voice)\/(0|[1-9]\d{0,3})$/.exec(path);
  if (!match || Number(match[2]) >= media[match[1]].count) return null;
  return { kind: match[1], id: Number(match[2]), ...media[match[1]] };
}

async function album(bucket, prefix) {
  const ids = { photos: [], tapes: [], voices: [] };
  let cursor;
  do {
    const page = await bucket.list({ prefix, cursor });
    for (const { key } of page.objects) {
      if (!key.startsWith(prefix)) continue;
      const item = slot(key.slice(prefix.length));
      if (item) ids[item.kind + "s"].push(item.id);
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  for (const group of Object.values(ids)) group.sort((a, b) => a - b);
  return reply(200, JSON.stringify(ids), {
    "Content-Type": "application/json",
  });
}

function validCaption(raw) {
  // The canonical encodeURIComponent form is ASCII. Bound both its storage
  // size and the original Unicode text, since Persian letters expand in transit.
  if (raw.length > 1900) return false;
  try {
    const text = decodeURIComponent(raw);
    return (
      Array.from(text).length <= 500 &&
      !text.includes("\0") &&
      encodeURIComponent(text) === raw
    );
  } catch {
    return false;
  }
}

function matchesType(kind, bytes) {
  // Check container signatures in addition to the declared MIME type.
  if (kind === "photo") {
    return (
      bytes.length >= 5 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff &&
      bytes.at(-2) === 0xff &&
      bytes.at(-1) === 0xd9
    );
  }
  if (bytes.length < 44) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return (
    view.getUint32(0) === 0x52494646 && // RIFF
    view.getUint32(4, true) === bytes.length - 8 &&
    view.getUint32(8) === 0x57415645
  ); // WAVE
}

async function upload(request, bucket, key, item) {
  const type = request.headers
    .get("Content-Type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (type !== item.type) return reply(415);
  const caption = request.headers.get("X-Caption");
  if (caption !== null && (item.kind !== "photo" || !validCaption(caption)))
    return reply(400);
  const length = request.headers.get("Content-Length");
  if (!request.body || (length !== null && !/^\d+$/.test(length)))
    return reply(400);
  if (Number(length) > item.limit) return reply(413);

  // Buffer only up to the cap. Do not replace a good upload until the entire
  // new stream has passed validation, including when Content-Length is absent.
  const data = new Uint8Array(length === null ? item.limit : Number(length));
  const reader = request.body.getReader();
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (size + value.byteLength > data.length) {
      await reader.cancel();
      return reply(size + value.byteLength > item.limit ? 413 : 400);
    }
    data.set(value, size);
    size += value.byteLength;
  }
  if (!size || (length !== null && size !== data.length)) return reply(400);
  const bytes = data.subarray(0, size);
  if (!matchesType(item.kind, bytes)) return reply(415);
  await bucket.put(key, bytes, {
    httpMetadata: { contentType: item.type },
    customMetadata: caption ? { caption } : {},
  });
  return reply(204);
}

// Ryan's finished lessons stay in his private book. Merge the file with an
// ETag condition so simultaneous devices cannot erase each other's work.
function validLessons(done) {
  return (
    Array.isArray(done) &&
    done.length <= 120 &&
    done.every((n) => Number.isInteger(n) && n >= 0 && n < 120)
  );
}
async function finishList(bucket, path, submitted) {
  for (let i = 0; i < 4; i++) {
    const file = await bucket.get(path);
    const before = file ? await file.json() : [];
    if (!validLessons(before)) throw Error("Invalid completion file");
    const done = [...new Set([...before, ...submitted])].sort((a, b) => a - b);
    if (done.length === before.length) return done;
    const saved = await bucket.put(path, JSON.stringify(done), {
      onlyIf: file ? { etagMatches: file.etag } : { etagDoesNotMatch: "*" },
      httpMetadata: { contentType: "application/json" },
    });
    if (saved) return done;
  }
  throw Error("Retry later");
}
async function relay(env, ryan, endpoint) {
  const url = new URL(endpoint);
  if (
    url.protocol !== "https:" ||
    url.pathname !== "/api/race/sync" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !/^[a-f0-9]{64}$/.test(env.BOOK_RACE_KEY)
  )
    throw Error("Race unavailable");
  const time = String(Date.now());
  const body = JSON.stringify({ ryan });
  const encode = (s) => new TextEncoder().encode(s);
  const key = await crypto.subtle.importKey(
    "raw",
    encode(env.BOOK_RACE_KEY),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const tag = await crypto.subtle.sign("HMAC", key, encode(time + "." + body));
  const signature = Array.from(new Uint8Array(tag), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
  const r = await fetch(url.href, {
    method: "POST",
    // The deployed Worker supports manual redirects. Reject 3xx below
    // without sending a signature or score to a Location target.
    redirect: "manual",
    headers: {
      "Content-Type": "application/json",
      "X-Race-Time": time,
      "X-Race-Signature": signature,
    },
    body,
    signal: AbortSignal.timeout(5500),
  });
  if (!r.ok) {
    await r.body?.cancel();
    throw Error("Sync status " + r.status);
  }
  const data = await r.json();
  if (
    ![data.ryan, data.hossein].every(
      (n) => Number.isInteger(n) && n >= 0 && n <= 120,
    ) ||
    data.total !== 120 ||
    data.ryan < ryan
  )
    throw Error("Invalid scoreboard");
  return { ryan: data.ryan, hossein: data.hossein, total: 120 };
}

async function race(request, env, prefix) {
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json")
    return reply(415);
  if (Number(request.headers.get("Content-Length")) > 640) return reply(413);
  if (!request.body) return reply(400);
  const reader = request.body.getReader();
  let body = "";
  const decoder = new TextDecoder();
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    if (chunk.value.length + body.length > 640) {
      await reader.cancel();
      return reply(413);
    }
    body += decoder.decode(chunk.value);
  }
  let submission;
  try {
    submission = JSON.parse(body);
  } catch {
    return reply(400);
  }
  if (!validLessons(submission?.done) || Object.keys(submission).length !== 1)
    return reply(400);
  const done = await finishList(
    env.BUCKET,
    "progress/" + prefix + "complete.json",
    submission.done,
  );
  let scores = { ryan: done.length, hossein: null, total: 120 };
  // Both addresses belong to the same book. Its highest-count update is
  // idempotent if the first request succeeded but the response was lost.
  const routes = [env.BOOK_RACE_URL, env.BOOK_RACE_ALTERNATE];
  for (const [index, endpoint] of routes.entries()) {
    if (!endpoint || (index && endpoint === routes[0])) continue;
    try {
      scores = await relay(env, done.length, endpoint);
      break;
    } catch (error) {
      // Never log a URL, authorization, request body, user or score.
      const reason =
        /^Sync status \d{3}$|^Invalid scoreboard$|^Race unavailable$/.test(
          error?.message,
        )
          ? error.message
          : error?.name === "TypeError"
            ? "request failed"
            : "unreachable";
      console.warn("Standings route", index + 1, reason);
    }
  }
  return reply(200, JSON.stringify({ ...scores, done }), {
    "Content-Type": "application/json",
  });
}

async function api(request, env, url) {
  const bucket = env.BUCKET;
  const user = request.headers.get("oai-authenticated-user-id");
  if (!user || /[\s,]/.test(user)) return reply(401);
  const path = url.pathname.slice(5);
  const item = slot(path);
  if (path !== "album" && path !== "race" && !item) return reply(404);
  const methods =
    path === "race" ? ["POST"] : item ? ["GET", "PUT", "DELETE"] : ["GET"];
  if (!methods.includes(request.method))
    return reply(405, null, { Allow: methods.join(", ") });
  if (request.method !== "GET") {
    const site = request.headers.get("Sec-Fetch-Site");
    if (
      request.headers.get("Origin") !== url.origin ||
      (site && site !== "same-origin")
    ) {
      return reply(403);
    }
  }
  if (!bucket) return reply(503);
  const prefix = await namespace(user);
  if (path === "race") return race(request, env, prefix);
  if (!item) return album(bucket, prefix);

  const key = prefix + path;
  if (request.method === "PUT") return upload(request, bucket, key, item);
  if (request.method === "DELETE") {
    await bucket.delete(key);
    return reply(204);
  }
  const file = await bucket.get(key);
  if (!file) return reply(404);
  const headers = { "Content-Type": item.type };
  const caption = file.customMetadata?.caption;
  if (item.kind === "photo" && caption && validCaption(caption))
    headers["X-Caption"] = caption;
  return reply(200, file.body, headers);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api" && !url.pathname.startsWith("/api/")) {
      return env.ASSETS ? env.ASSETS.fetch(request) : reply(404);
    }
    try {
      return await api(request, env, url);
    } catch {
      // No storage details, object keys, or user data in client errors.
      return reply(503);
    }
  },
};
