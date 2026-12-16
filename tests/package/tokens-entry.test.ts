// Contract (read, do not change): a values-only entry for apps that keep their own theme on another stack
// (pi Aave v3: Next 15, React 18, MUI 5). `@cp0x/pi-ui/tokens` gives the colors, radii, spacing, shadows and type scale
// and pulls in no component code: nothing from React, MUI, emotion, Radix or vaul, directly or through a shared chunk.
import {existsSync, readFileSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {describe, expect, it} from "vitest";

const root = process.cwd();
const dist = resolve(root, "dist");

const graph = (file: string, seen = new Set<string>()): Set<string> => {
  if (seen.has(file)) return seen;
  seen.add(file);
  const src = readFileSync(file, "utf8");
  for (const m of src.matchAll(/(?:import|export)\s*(?:[^'"]*?from\s*)?["'](\.{1,2}\/[^"']+)["']/g)) graph(resolve(dirname(file), m[1]), seen);
  return seen;
};

describe("tokens-only entry", () => {
  it("package.json exports ./tokens with its types, and typesVersions maps it for node10 resolution", () => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    expect(pkg.exports["./tokens"]).toEqual({types: "./dist/tokens.d.ts", import: "./dist/tokens.js"});
    expect(pkg.typesVersions["*"].tokens).toEqual(["./dist/tokens.d.ts"]);
  });

  it("dist/tokens.js gives the token values", async () => {
    expect(existsSync(join(dist, "tokens.js")), "dist/tokens.js").toBe(true);
    expect(existsSync(join(dist, "tokens.d.ts")), "dist/tokens.d.ts").toBe(true);
    const mod: Record<string, Record<string, unknown>> = await import(join(dist, "tokens.js"));
    expect(String(mod.colors?.accent).toLowerCase()).toBe("#00d4ff");
    expect(String(mod.colors?.bg).toLowerCase()).toBe("#16161f");
    for (const k of ["radius", "space", "shadow", "type"]) expect(mod[k], k).toBeTruthy();
  });

  it("dist/tokens.js and every chunk it loads import no component code", () => {
    const files = [...graph(join(dist, "tokens.js"))];
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/from\s*["'](react|react-dom|react\/jsx-runtime|@mui\/[^"']+|@emotion\/[^"']+|@radix-ui\/[^"']+|vaul)["']/);
      expect(src, f).not.toMatch(/import\s*["'][^"']+\.css["']/);
    }
  });
});
