// @vitest-environment jsdom
// Contract of the MUI adapter (read, do not change): the CSS MUI components actually get under createPiTheme().
import {cleanup, render} from "@testing-library/react";
import {Button, ButtonBase, Dialog, DialogContent, OutlinedInput, Paper, Tab, Tabs} from "@mui/material";
import {ThemeProvider} from "@mui/material/styles";
import type {ReactNode} from "react";
import {afterEach, describe, expect, it} from "vitest";
import {createPiTheme} from "../../src/mui";
import {colors, radius, shadow} from "../../src/theme/tokens";

const theme = createPiTheme();
const flat = (s: string) => s.toLowerCase().replace(/\s+/g, "");
const rules = (): {sel: string; body: string}[] => {
  const css = Array.from(document.querySelectorAll("style")).map((s) => s.textContent ?? "").join("\n");
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({sel: m[1]!.trim(), body: flat(m[2]!)}));
};
const any = (sel: (s: string) => boolean, body: (b: string) => boolean) => rules().some((r) => sel(r.sel) && body(r.body));
const show = (node: ReactNode) => render(<ThemeProvider theme={theme}>{node}</ThemeProvider>);
// A token may be written literally or as its CSS variable from the same package (the stylesheet defines them).
const tok = (literal: string, cssVar: string) => [flat(literal), `var(--${cssVar})`];
const has = (b: string, prop: string, values: string[]) => values.some((v) => b.includes(`${prop}:${v}`));
const RING = /outline:2px(solid)?(#00d4ff|var\(--accent\))|box-shadow:0(px)?0(px)?0(px)?2px(#00d4ff|var\(--accent\))/;

afterEach(() => {
  cleanup();
  document.head.querySelectorAll("style").forEach((s) => s.remove());
});

describe("createPiTheme — palette and type from the swap tokens", () => {
  it("is a dark palette built from the tokens", () => {
    expect(theme.palette.mode).toBe("dark");
    expect(theme.palette.primary.main).toBe(colors.accent);
    expect(theme.palette.background.default).toBe(colors.bg);
    expect(theme.palette.background.paper).toBe(colors.surface1);
    expect(theme.palette.text.primary).toBe(colors.ink);
    expect(theme.palette.success.main).toBe(colors.green);
    expect(theme.palette.warning.main).toBe(colors.amber);
    expect(theme.palette.error.main).toBe(colors.red);
  });

  it("uses one font family, with system CJK fonts right after Cp0xGrotesk", () => {
    const stack = String(theme.typography.fontFamily).split(",").map((f) => f.trim().replace(/^["']|["']$/g, ""));
    expect(stack.slice(0, 5)).toEqual(["Cp0xGrotesk", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC"]);
  });
});

describe("createPiTheme — what the components draw", () => {
  it("a text field has no visible frame and gets the accent ring when focused", () => {
    show(<OutlinedInput />);
    const notched = (s: string) => s.includes("notchedOutline") && !s.includes("Mui-error");
    expect(any(notched, (b) => /border(-width)?:(none|0(px)?)(;|$)|border-color:transparent/.test(b)), "frame hidden").toBe(true);
    expect(any((s) => s.includes("Mui-focused"), (b) => RING.test(b)), "focus ring").toBe(true);
  });

  it("the keyboard focus of any button shows the accent ring", () => {
    show(<ButtonBase>Go</ButtonBase>);
    expect(any((s) => s.includes("focusVisible") || s.includes(":focus-visible"), (b) => RING.test(b))).toBe(true);
  });

  it("the main action is filled with the accent and carries the accent levitation", () => {
    show(<Button variant="contained" color="primary">Review</Button>);
    const btn = (s: string) => s.includes("MuiButton");
    expect(any(btn, (b) => has(b, "background-color", tok(colors.accent, "accent")) || has(b, "background", tok(colors.accent, "accent")))).toBe(true);
    expect(any(btn, (b) => has(b, "box-shadow", tok(shadow.buttonAccent, "sh-button-accent")))).toBe(true);
  });

  it("cards float on fill and shadow: radius 20, the card shadow, no border", () => {
    show(<Paper>card</Paper>);
    const paper = (s: string) => s.includes("MuiPaper");
    expect(any(paper, (b) => has(b, "border-radius", tok(`${radius.card}px`, "r-card")))).toBe(true);
    expect(any(paper, (b) => has(b, "box-shadow", tok(shadow.card, "sh-card")))).toBe(true);
    expect(any(paper, (b) => /border:1px|border-width:1px/.test(b))).toBe(false);
  });

  it("the selected tab sits on the accent tint, not on a bright fill", () => {
    show(<Tabs value={0}><Tab label="Vaults" /><Tab label="Markets" /></Tabs>);
    const selected = (s: string) => s.includes("MuiTab") && s.includes("Mui-selected");
    expect(any(selected, (b) => has(b, "background-color", tok(colors.accentBg, "accent-bg")) || has(b, "background", tok(colors.accentBg, "accent-bg")))).toBe(true);
    expect(any(selected, (b) => has(b, "color", tok(colors.accent, "accent")))).toBe(true);
  });

  it("a dialog looks like a sheet: radius 20", () => {
    show(<Dialog open><DialogContent>sheet</DialogContent></Dialog>);
    expect(any((s) => s.includes("MuiDialog-paper") || s.includes("MuiDialog"), (b) => has(b, "border-radius", tok(`${radius.card}px`, "r-card")))).toBe(true);
  });
});
