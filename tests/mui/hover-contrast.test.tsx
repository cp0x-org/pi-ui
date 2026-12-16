// @vitest-environment jsdom
// Contract of hover contrast (read, do not change). Secondary text (--muted) on the hover fill (--menu-hover) is 4.17:1,
// under the 4.5:1 normal text needs (inactive tabs, default chips, autocomplete tags). Controls whose text is --muted
// brighten it to --ink2 on hover; coloured chips keep their colour, which reads on
// the hover fill.
import {cleanup, render} from "@testing-library/react";
import {Chip, Tab, Tabs, ToggleButton, ToggleButtonGroup} from "@mui/material";
import {ThemeProvider} from "@mui/material/styles";
import {afterEach, describe, expect, it} from "vitest";
import {createPiTheme} from "../../src/mui";
import {colors} from "../../src/theme/tokens";

const theme = createPiTheme();
const flat = (s: string) => s.toLowerCase().replace(/\s+/g, "");
const rules = (): {sel: string; body: string}[] => {
  const css = Array.from(document.querySelectorAll("style")).map((s) => s.textContent ?? "").join("\n");
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({sel: m[1]!.trim(), body: flat(m[2]!)}));
};
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};
const ink2 = flat(colors.ink2);
const hoverHasInk2 = (match: (sel: string) => boolean) => rules().some((r) => match(r.sel) && r.sel.includes(":hover") && r.body.includes(`color:${ink2}`) && !r.body.includes("background-color:" + ink2));

afterEach(() => {
  cleanup();
  document.head.querySelectorAll("style").forEach((s) => s.remove());
});

describe("hover contrast", () => {
  it("the token pair explains the rule: --muted fails on the hover fill, --ink2 and the chip tones pass", () => {
    expect(contrast(colors.muted, colors.menuHover)).toBeLessThan(4.5);
    expect(contrast(colors.ink2, colors.menuHover)).toBeGreaterThanOrEqual(4.5);
    for (const tone of [colors.accent, colors.green, colors.amber, colors.red]) expect(contrast(tone, colors.menuHover)).toBeGreaterThanOrEqual(4.5);
  });
  it("an inactive tab brightens its text to --ink2 on hover", () => {
    render(<ThemeProvider theme={theme}><Tabs value={0}><Tab label="a" /><Tab label="b" /></Tabs></ThemeProvider>);
    expect(hoverHasInk2((sel) => sel.includes("MuiTab-root") || /css-[\w-]+:hover/.test(sel))).toBe(true);
  });
  it("a toggle button brightens its text to --ink2 on hover", () => {
    render(<ThemeProvider theme={theme}><ToggleButtonGroup value="a" exclusive><ToggleButton value="a">a</ToggleButton><ToggleButton value="b">b</ToggleButton></ToggleButtonGroup></ThemeProvider>);
    expect(hoverHasInk2((sel) => sel.includes("MuiToggleButton") || /css-[\w-]+:hover/.test(sel))).toBe(true);
  });
  it("a default clickable or deletable chip brightens its text to --ink2 on hover; coloured chips keep their colour", () => {
    render(<ThemeProvider theme={theme}><Chip label="x" onClick={() => {}} /><Chip label="y" onDelete={() => {}} /><Chip label="z" color="error" onClick={() => {}} /></ThemeProvider>);
    const r = rules();
    const def = r.filter((x) => x.sel.includes("MuiChip-colorDefault") && x.sel.includes(":hover") && x.body.includes(`color:${ink2}`));
    expect(def.some((x) => x.sel.includes("MuiChip-clickable")), "default clickable chip").toBe(true);
    expect(def.some((x) => x.sel.includes("MuiChip-deletable")), "default deletable chip").toBe(true);
    // No hover rule repaints every chip's text (that would drop the meaning of coloured chips).
    const all = r.filter((x) => x.sel.includes(":hover") && /MuiChip-(clickable|deletable)/.test(x.sel) && !x.sel.includes("MuiChip-colorDefault") && x.body.includes(`color:${ink2}`));
    expect(all).toEqual([]);
  });
});
