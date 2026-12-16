// @vitest-environment jsdom
// Contract of the table row hover (read, do not change). Secondary text (--muted) on the old hover fill (--menu-hover) is
// 4.17:1, under the 4.5:1 normal text needs; axe flagged hovered rows. The hover
// fill is --surface3-alt: --muted on it is 4.53:1, and the row still lifts visibly off a card (1.10:1).
import {cleanup, render} from "@testing-library/react";
import {Table, TableBody, TableCell, TableRow} from "@mui/material";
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

afterEach(() => {
  cleanup();
  document.head.querySelectorAll("style").forEach((s) => s.remove());
});

describe("createPiTheme — table row hover", () => {
  it("fills a hovered body row with --surface3-alt, on which secondary text reads at AA", () => {
    render(
      <ThemeProvider theme={theme}>
        <Table><TableBody><TableRow><TableCell>a</TableCell></TableRow></TableBody></Table>
      </ThemeProvider>,
    );
    const hover = rules().filter((r) => r.sel.includes("MuiTableRow") && r.sel.includes(":hover") && !r.sel.includes("Mui-selected"));
    expect(hover.length).toBeGreaterThan(0);
    const fill = [flat(colors.surface3Alt), "var(--surface3-alt)"];
    // The rule that wins (the last one in the sheet) for a plain row and for MUI's ".MuiTableRow-hover:hover" (rows with
    // the hover prop) both take the new fill; MUI's own default for the hover prop comes earlier and loses.
    const filled = hover.filter((r) => /background-color:/.test(r.body));
    const last = (pick: (sel: string) => boolean) => filled.filter((r) => pick(r.sel)).pop();
    for (const [what, pick] of [
      ["a plain body row", (sel: string) => sel.includes(":not(")],
      ["a row with the hover prop", (sel: string) => sel.includes("MuiTableRow-hover")],
    ] as const) {
      const winner = last(pick);
      expect(winner, what).toBeTruthy();
      expect(fill.some((f) => winner!.body.includes(`background-color:${f}`)), `${what}: ${winner!.sel}`).toBe(true);
    }
    expect(contrast(colors.muted, colors.surface3Alt)).toBeGreaterThanOrEqual(4.5);
  });
});
