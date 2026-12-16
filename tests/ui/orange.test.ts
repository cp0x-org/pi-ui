// Contract of the orange step (read, do not change). Ordinal scales of severity (the D/C/B/A ratings of the restrictions
// monitor) need a colour between red and amber; color-mix() built it at run time, but the production browserslist of the
// interfaces includes Chrome 109 and iOS Safari 15.6, which do not support it. The orange is the OKLab
// midpoint of --red and --amber, precomputed: #f2865b, with a 12% fill like --red-bg. MUI's palette.orange is this orange
// (it used to be a copy of amber); warning stays amber.
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {describe, expect, it} from "vitest";
import {createPiTheme} from "../../src/mui";
import {colors} from "../../src/theme/tokens";

const css = readFileSync(resolve(process.cwd(), "src/theme/tokens.css"), "utf8");
const vars = new Map([...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

describe("orange step between red and amber", () => {
  it("is a token in tokens.ts and tokens.css, with its fill", () => {
    expect((colors as Record<string, string>).orange).toBe("#f2865b");
    expect(vars.get("orange")).toBe("#f2865b");
    expect(vars.get("orange-bg")?.replace(/\s+/g, "")).toBe("rgba(242,134,91,0.12)");
  });

  it("reads as text on every dark surface (WCAG AA 4.5:1)", () => {
    for (const bg of [colors.bg, colors.surface1, colors.surface3]) expect(contrast("#f2865b", bg), bg).toBeGreaterThanOrEqual(4.5);
  });

  it("is MUI's palette.orange; warning stays amber", () => {
    const theme = createPiTheme() as unknown as {palette: {orange: {main: string}; warning: {main: string}}};
    expect(theme.palette.orange.main).toBe("#f2865b");
    expect(theme.palette.warning.main).toBe(colors.amber);
  });
});
