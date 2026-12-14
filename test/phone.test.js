import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync("public/site.webmanifest", "utf8"));
const html = readFileSync("index.html", "utf8");

test("Launch the book from a phone on either the domain or GitHub Pages", () => {
  assert.match(
    html,
    /rel="manifest" href="\.\/site.webmanifest" crossorigin="use-credentials"/,
  );
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.short_name, "Farsi");
  for (const path of ["/", "/Farsi/"]) {
    const base = "https://example.org" + path;
    const file = new URL("site.webmanifest", base);
    for (const field of ["id", "scope", "start_url"])
      assert.equal(new URL(manifest[field], file).href, base);
    for (const item of manifest.shortcuts)
      assert.equal(new URL(item.url, file).href, base + item.url.slice(2));
  }
});
test("The Apple artwork and Android masks have the advertised opaque PNG sizes", () => {
  assert.match(
    html,
    /rel="apple-touch-icon" sizes="180x180" href="\.\/icons\/simurgh-180.png"/,
  );
  assert.deepEqual(
    manifest.icons.map((i) => [i.sizes, i.purpose]),
    [
      ["192x192", "any"],
      ["512x512", "any"],
      ["512x512", "maskable"],
    ],
  );
  const files = [
    ...manifest.icons,
    ...[32, 48, 180].map((n) => ({
      src: "./icons/simurgh-" + n + ".png",
      sizes: n + "x" + n,
    })),
  ];
  for (const { src, sizes } of files) {
    const buf = readFileSync("public/" + src);
    assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(buf.readUInt32BE(16) + "x" + buf.readUInt32BE(20), sizes);
    assert.equal(buf[25], 2, "RGB with no alpha channel");
  }
});
