// Contract of the global scrollbar (read, do not change). The subtle global thumb (--surface3) was nearly invisible
// on menus and the page (1.02:1 on a dropdown, 1.14:1 on the document), and a
// long list (countries) gave no sign that it scrolls. One visible thumb everywhere: --dim on a transparent track, which
// also covers scrolling tables, so the table-only override goes.
import {readFileSync} from "node:fs";
import {describe, expect, it} from "vitest";
import {colors} from "../../src/theme/tokens";

const css = readFileSync("src/theme/base.css", "utf8");
const surfaces = readFileSync("src/mui/overrides/surfaces.ts", "utf8");
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

describe("global scrollbar", () => {
  it("is --dim on a transparent track for every element", () => {
    const rule = css.match(/(^|\n)\*\s*\{([^}]*)\}/);
    expect(rule, "a `* { … }` rule in base.css").toBeTruthy();
    expect(rule![2].replace(/\s+/g, " ")).toMatch(/scrollbar-color:\s*var\(--dim\) transparent;/);
    expect(css).not.toMatch(/scrollbar-color:\s*var\(--surface3\)/);
  });
  it("reads against the page, cards and menus (non-text contrast of at least 3:1)", () => {
    for (const bg of [colors.bg, colors.surface1, colors.surface3, colors.menu]) expect(contrast(colors.dim, bg)).toBeGreaterThanOrEqual(3);
  });
  it("leaves no table-only scrollbar override (the global rule covers tables)", () => {
    expect(surfaces).not.toMatch(/MuiTableContainer[\s\S]{0,120}scrollbarColor/);
  });
});
