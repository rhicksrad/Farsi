import { readFileSync } from "node:fs";
import { alphabet } from "../src/course.js";
import { numbers } from "../src/numbers.js";

// One transfer per visible set of small clips. Keep the separate MP3s as
// fallbacks and for direct playback from search and the correction editor.
export function soundPacks() {
  const groups = new Map([["letters", alphabet]]);
  for (let d = 0; d < 10; d++) {
    groups.set(
      "numbers-" + d,
      numbers.slice(d * 10, d === 9 ? 101 : d * 10 + 10),
    );
  }
  function encode(group) {
    return JSON.stringify(
      Object.fromEntries(
        group.map(({ id }) => {
          const file = readFileSync("public/book/audio/" + id + ".mp3");
          return [id, file.toString("base64")];
        }),
      ),
    );
  }
  return {
    name: "ketab-sound-packs",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = req.url.match(
          /^\/book\/packs\/(letters|numbers-\d)\.json$/,
        )?.[1];
        if (!name) return next();
        res.setHeader("Content-Type", "application/json");
        res.end(encode(groups.get(name)));
      });
    },
    generateBundle() {
      for (const [name, group] of groups)
        this.emitFile({
          type: "asset",
          fileName: "book/packs/" + name + ".json",
          source: encode(group),
        });
    },
  };
}
