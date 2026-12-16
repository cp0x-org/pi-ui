// Contract of the Vite plugin entry (read, do not change). The licence files of pi-ui travelled only in one interface's
// Docker stage, so a plain `vite build` shipped pi-ui's code and fonts without them.
// `@cp0x/pi-ui/vite` exports piUiLicenses(): in every build it emits licenses/pi-ui/LICENSE, NOTICE and OFL.txt, read
// from the package itself (next to its dist), so an interface adds one plugin and nothing else.
import {existsSync, readFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {describe, expect, it} from "vitest";

const root = process.cwd();
const dist = resolve(root, "dist");

describe("@cp0x/pi-ui/vite", () => {
  it("ships vite.js with its types and exports it as ./vite", () => {
    for (const f of ["vite.js", "vite.d.ts"]) expect(existsSync(join(dist, f)), f).toBe(true);
    const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
    expect(pkg.exports["./vite"]).toEqual({types: "./dist/vite.d.ts", import: "./dist/vite.js"});
    expect(readFileSync(join(dist, "vite.js"), "utf8")).not.toMatch(/from\s*["']vite["']/);
  });

  it("piUiLicenses() emits the licence, the notice and the font licence of the package in a build", async () => {
    const mod = await import(pathToFileURL(join(dist, "vite.js")).href);
    const plugin = mod.piUiLicenses();
    expect(plugin.name).toMatch(/pi-ui/);
    expect(plugin.apply).toBe("build");
    const emitted: {type: string; fileName: string; source: string | Uint8Array}[] = [];
    await plugin.generateBundle.call({emitFile: (f: (typeof emitted)[number]) => emitted.push(f)}, {}, {});
    const byName = Object.fromEntries(emitted.map((f) => [f.fileName, Buffer.from(f.source).toString("utf8")]));
    expect(Object.keys(byName).sort()).toEqual(["licenses/pi-ui/LICENSE", "licenses/pi-ui/NOTICE", "licenses/pi-ui/OFL.txt"]);
    expect(emitted.every((f) => f.type === "asset")).toBe(true);
    expect(byName["licenses/pi-ui/LICENSE"]).toBe(readFileSync(resolve(root, "LICENSE"), "utf8"));
    expect(byName["licenses/pi-ui/NOTICE"]).toBe(readFileSync(resolve(root, "NOTICE"), "utf8"));
    expect(byName["licenses/pi-ui/OFL.txt"]).toBe(readFileSync(join(dist, "OFL.txt"), "utf8"));
  });
});
