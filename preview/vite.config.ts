const {resolve} = require("node:path") as typeof import("node:path");

module.exports = {
  root: __dirname,
  base: "./",
  cacheDir: resolve(__dirname, "../.tmp/vite-preview"),
} satisfies import("vite").UserConfig;
