// @vitest-environment jsdom
// Contract of table row geometry (read, do not change). The last body row drops its visible divider but keeps the
// border's width (transparent), so every row of a table has the same height: with `border-bottom: 0` the last row was
// 1px shorter and the restrictions monitor's own smoke check "all rows have the same height" failed.
import {cleanup, render} from "@testing-library/react";
import {Table, TableBody, TableCell, TableRow} from "@mui/material";
import {ThemeProvider} from "@mui/material/styles";
import {afterEach, describe, expect, it} from "vitest";
import {createPiTheme} from "../../src/mui";

const theme = createPiTheme();
const flat = (s: string) => s.toLowerCase().replace(/\s+/g, "");
const rules = (): {sel: string; body: string}[] => {
  const css = Array.from(document.querySelectorAll("style")).map((s) => s.textContent ?? "").join("\n");
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({sel: m[1]!.trim(), body: flat(m[2]!)}));
};

afterEach(() => {
  cleanup();
  document.head.querySelectorAll("style").forEach((s) => s.remove());
});

describe("createPiTheme — table rows", () => {
  it("keeps the last row's border width and only hides its colour", () => {
    render(
      <ThemeProvider theme={theme}>
        <Table>
          <TableBody>
            <TableRow><TableCell>a</TableCell></TableRow>
            <TableRow><TableCell>b</TableCell></TableRow>
          </TableBody>
        </Table>
      </ThemeProvider>,
    );
    const last = rules().filter((r) => r.sel.includes("last-child") && r.sel.includes("MuiTableCell-body"));
    expect(last.length, "a rule styles the cells of the last row").toBeGreaterThan(0);
    for (const r of last) {
      expect(r.body, r.sel).not.toMatch(/border-bottom:(0|none)(px)?(;|$)|border-bottom-width:0(px)?(;|$)|border-bottom-style:none/);
    }
    expect(last.some((r) => /border-bottom-color:transparent/.test(r.body))).toBe(true);
  });
});
