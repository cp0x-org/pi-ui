// Contract of subpath types under legacy resolution (read, do not change). The interfaces type-check their vite config
// with moduleResolution "Node" (node10), which ignores package.json "exports": `@cp0x/pi-ui/vite` raised TS2307 there.
// typesVersions maps every subpath to its .d.ts, so node10 finds the types too.
import {mkdirSync, rmSync, symlinkSync} from "node:fs";
import {join, resolve} from "node:path";
import ts from "typescript";
import {afterAll, describe, expect, it} from "vitest";

const root = process.cwd();
const tmp = resolve(root, ".tmp/legacy-resolution");
rmSync(tmp, {recursive: true, force: true});
mkdirSync(join(tmp, "node_modules/@cp0x"), {recursive: true});
symlinkSync(root, join(tmp, "node_modules/@cp0x/pi-ui"), "dir");
afterAll(() => rmSync(tmp, {recursive: true, force: true}));

const resolveUnder = (kind: ts.ModuleResolutionKind, spec: string) =>
  ts.resolveModuleName(spec, join(tmp, "vite.config.mts"), {moduleResolution: kind, module: ts.ModuleKind.ESNext}, ts.sys).resolvedModule?.resolvedFileName;

describe("subpath types under legacy node10 resolution", () => {
  for (const [spec, file] of [["@cp0x/pi-ui/vite", "dist/vite.d.ts"], ["@cp0x/pi-ui/mui", "dist/mui.d.ts"], ["@cp0x/pi-ui/rainbowkit", "dist/rainbowkit.d.ts"]] as const) {
    it(`${spec} resolves to ${file} with moduleResolution Node10 (as with Bundler)`, () => {
      const legacy = resolveUnder(ts.ModuleResolutionKind.Node10, spec);
      expect(legacy, spec).toBeTruthy();
      expect(resolve(legacy!).replace(/\\/g, "/").endsWith(file)).toBe(true);
      expect(resolveUnder(ts.ModuleResolutionKind.Bundler, spec)?.replace(/\\/g, "/").endsWith(file)).toBe(true);
    });
  }
});
