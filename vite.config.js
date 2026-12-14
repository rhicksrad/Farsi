import { soundPacks } from "./scripts/sound-packs.mjs";
import { defineConfig } from "vite";
import { existsSync, mkdirSync, copyFileSync } from "node:fs";

// The Sites checkout is distinguished by its deployment manifest. GitHub
// Pages builds keep their relative URLs and have no album or storage API.
const cloud = existsSync(".openai/hosting.json");
export default defineConfig({
  base: cloud ? "/" : "./",
  define: { __KETAB_CLOUD__: JSON.stringify(cloud) },
  plugins: [
    soundPacks(),
    ...(cloud
      ? [
          {
            name: "private-album-worker",
            apply: "build",
            closeBundle() {
              mkdirSync("dist/server", { recursive: true });
              mkdirSync("dist/.openai", { recursive: true });
              copyFileSync("worker/index.js", "dist/server/index.js");
              copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
            },
          },
        ]
      : []),
  ],
  build: {
    outDir: cloud ? "dist/client" : "dist",
    rollupOptions: { input: ["index.html", "arcade.html"] },
    chunkSizeWarningLimit: 650,
  },
});
