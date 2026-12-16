// Contract of the built entries (read, do not change): ./mui and ./rainbowkit ship next to the main entry.
import {existsSync, readFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {describe, expect, it} from "vitest";

const dist = resolve(process.cwd(), "dist");

describe("built entries", () => {
  it("ships mui.js and rainbowkit.js with their types and does not bundle MUI", async () => {
    for (const f of ["mui.js", "mui.d.ts", "rainbowkit.js", "rainbowkit.d.ts"]) expect(existsSync(join(dist, f)), f).toBe(true);
    const mui = readFileSync(join(dist, "mui.js"), "utf8");
    expect(mui).toMatch(/from\s*["']@mui\/material/);
    expect(mui.length).toBeLessThan(80_000);
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), "package.json"), "utf8"));
    expect(Object.keys(pkg.exports)).toEqual(expect.arrayContaining([".", "./style.css", "./mui", "./rainbowkit"]));
  });
});
