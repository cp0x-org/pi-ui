// Contract (read, do not change): a fonts-only stylesheet for apps that keep their own theme and shell
// (pi Aave v3: Next 15 + MUI 5 with its own theme). It carries the four @font-face rules of Cp0xGrotesk and nothing
// else, so none of the shell's global rules (the zoom steps, the resets of img, lists and links) ride along.
import {existsSync, readFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {describe, expect, it} from "vitest";

const dist = resolve(process.cwd(), "dist");

describe("fonts-only entry", () => {
  it("package.json exports ./fonts.css as ./dist/fonts.css", () => {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), "package.json"), "utf8"));
    expect(pkg.exports["./fonts.css"]).toBe("./dist/fonts.css");
  });

  it("dist/fonts.css holds the four @font-face rules with the font files next to it, and nothing else", () => {
    const file = join(dist, "fonts.css");
    expect(existsSync(file), "dist/fonts.css").toBe(true);
    const s = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const faces = s.match(/@font-face\s*\{[^}]*\}/g) ?? [];
    expect(faces).toHaveLength(4);
    expect(s.replace(/@font-face\s*\{[^}]*\}/g, "").trim()).toBe("");
    for (const w of ["Regular", "Medium", "SemiBold", "Bold"]) {
      const m = s.match(new RegExp(`url\\(\\s*["']?\\./(Cp0xGrotesk-${w}[^"')?]*\\.woff2)["']?\\s*\\)`));
      expect(m, `${w}: url(./Cp0xGrotesk-${w}….woff2)`).not.toBeNull();
      expect(existsSync(join(dist, m![1])), m![1]).toBe(true);
    }
    expect(faces.every((f) => /font-family:\s*["']?Cp0xGrotesk["']?/.test(f))).toBe(true);
    expect(s).not.toMatch(/url\(\s*["']?(https?:)?\/\//i);
  });

  it("the full stylesheet still carries the fonts and the tokens", () => {
    const s = readFileSync(join(dist, "style.css"), "utf8");
    expect(s).toContain("Cp0xGrotesk");
    expect(s).toMatch(/--accent:/);
  });
});
