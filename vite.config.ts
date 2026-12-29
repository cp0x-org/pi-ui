const {readFile} = require("node:fs/promises") as typeof import("node:fs/promises");
const {resolve} = require("node:path") as typeof import("node:path");

module.exports = {
  base: "./",
  cacheDir: ".tmp/vite",
  publicDir: false,
  plugins: [
    {
      name: "package-assets",
      apply: "build",
      async buildStart() {
        // Vite loads the workspace configs as CommonJS without writing to node_modules.
        this.emitFile({type: "asset", fileName: "package.json", source: '{"type":"module"}\n'});
        // TypeScript emits the directory entries as <entry>/index.d.ts.
        for (const entry of ["mui", "rainbowkit", "vite"]) {
          this.emitFile({
            type: "asset",
            fileName: `${entry}.d.ts`,
            source: `export * from "./${entry}/index.js";\n`,
          });
        }
        this.emitFile({
          type: "asset",
          fileName: "OFL.txt",
          source: await readFile(resolve(__dirname, "src/fonts/OFL.txt")),
        });
      },
    },
    {
      name: "fonts-entry",
      apply: "build",
      async buildStart() {
        // A fonts-only entry for apps that keep their own theme and shell (pi Aave v3: Next 15 + MUI 5). It carries
        // the four @font-face rules and nothing else, so none of base.css's global rules ride along. The urls point at
        // the font files Vite copies next to the stylesheet, as in dist/style.css.
        const css = (await readFile(resolve(__dirname, "src/theme/fonts.css"), "utf8"))
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/"\.\.\/fonts\/([^"?]+\.woff2)\?no-inline"/g, '"./$1"')
          .trim();
        this.emitFile({type: "asset", fileName: "fonts.css", source: `${css}\n`});
      },
    },
    {
      name: "site-menu-styles",
      apply: "build",
      async buildStart() {
        // The site menu's stylesheet on its own, for a page that draws the menu without the React component
        // (cp0x.com, Vue). The font url points at the file Vite copies next to it, as in dist/style.css.
        const css = (await readFile(resolve(__dirname, "src/site-menu/site-menu.css"), "utf8"))
          .replace(/"\.\.\/fonts\/([^"?]+\.woff2)\?no-inline"/g, '"./$1"');
        this.emitFile({type: "asset", fileName: "site-menu.css", source: css});
      },
    },
  ],
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, "src/index.ts"),
        mui: resolve(__dirname, "src/mui/index.ts"),
        rainbowkit: resolve(__dirname, "src/rainbowkit/index.ts"),
        vite: resolve(__dirname, "src/vite/index.ts"),
        tokens: resolve(__dirname, "src/tokens.ts"),
        "site-menu": resolve(__dirname, "src/site-menu/menu.ts"),
      },
      formats: ["es"],
      fileName: (_format, entry) => `${entry}.js`,
      cssFileName: "style",
    },
    cssCodeSplit: false,
    // The interfaces build with Vite 6, whose default target reaches Safari 14; Vite 8's default wrote media queries in
    // range syntax, which Safari reads only from 16.4, so older phones lost every breakpoint of the shell. The floor is
    // Safari 14.1 / iOS 14.5, the first with logical properties: below it the build turns inset-inline-end into
    // left/right picked by :lang(), wrong for a page whose language and direction differ. iOS is named on its own: with
    // desktop Safari alone the build drops -webkit-text-size-adjust.
    cssTarget: ["chrome87", "edge88", "firefox78", "safari14.1", "ios14.5"],
    rolldownOptions: {
      external: [
        "react", "react-dom", "react/jsx-runtime", "@radix-ui/react-dialog", "vaul",
        /^@mui\/material(?:\/|$)/, /^@emotion\//, /^@rainbow-me\/rainbowkit(?:\/|$)/, /^node:/,
      ],
      output: {
        assetFileNames: "[name][extname]",
      },
    },
  },
} satisfies import("vite").UserConfig;
