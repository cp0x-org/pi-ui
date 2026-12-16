// Contract (read, do not change): wide screens get a gentle optical scale, not a magnifier. The owner saw zoom 1.6 in a
// 2574px window as "browser zoom at 170%"; the chosen design caps the root zoom at 1.2 and spends the width
// on layout. The built stylesheet zooms the root in three steps of the viewport width.
import {readFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {describe, expect, it} from "vitest";

const css = readFileSync(join(resolve(process.cwd(), "dist"), "style.css"), "utf8").replace(/\s+/g, " ");
const STEPS: [number, number][] = [[1680, 1.06], [2200, 1.14], [2900, 1.2]];
// The minifier may write the query as "min-width: Npx" or in the range form "width >= Npx".
const media = (min: number) => `@media[^{]*(min-width:\\s*${min}px|width\\s*>=\\s*${min}px)[^{]*\\{`;

describe("wide-screen scale", () => {
  it.each(STEPS)("from %ipx the root is zoomed to %s", (min, zoom) => {
    const block = new RegExp(`${media(min)}\\s*(html|:root)\\s*\\{[^}]*zoom:\\s*${zoom}\\s*;?[^}]*\\}`);
    expect(css).toMatch(block);
  });

  it("the root is never zoomed beyond 1.2 and the old steps are gone", () => {
    const zooms = [...css.matchAll(/(?<![-\w])zoom:\s*([\d.]+)/g)].map((m) => Number(m[1]));
    expect(zooms.length).toBeGreaterThan(0);
    expect(Math.max(...zooms)).toBeLessThanOrEqual(1.2);
    expect(zooms.sort((a, b) => a - b)).toEqual([1.06, 1.14, 1.2]);
  });
});

describe("page height under the zoom", () => {
  // A zoomed root makes 100dvh taller than the window by the zoom factor; the shell divides it back, so a short page
  // keeps its footer at the bottom of the window instead of pushing it out of view.
  it.each(STEPS)("from %ipx the zoom step also sets --ui-zoom: %s", (min, zoom) => {
    const block = new RegExp(`${media(min)}[^@]*--ui-zoom:\\s*${zoom}\\b`);
    expect(css).toMatch(block);
  });
  it("the shell's minimum height is the window height divided by the zoom", () => {
    expect(css).toMatch(/min-height:\s*calc\(\s*100dvh\s*\/\s*var\(\s*--ui-zoom\s*,\s*1\s*\)\s*\)/);
  });
});

// The left and right padding that a declaration block leaves in effect (left-to-right text), whatever form sets them.
const sides = (decls: string) => {
  let left: string | undefined;
  let right: string | undefined;
  for (const d of decls.split(";")) {
    const m = d.match(/^\s*([\w-]+)\s*:\s*(.+?)\s*$/);
    if (!m) continue;
    const v = m[2].replace(/\s*!important$/, "").split(/\s+/);
    if (m[1] === "padding") {
      right = v[1] ?? v[0];
      left = v[3] ?? v[1] ?? v[0];
    } else if (m[1] === "padding-inline") {
      left = v[0];
      right = v[1] ?? v[0];
    } else if (m[1] === "padding-inline-start" || m[1] === "padding-left") left = v[0];
    else if (m[1] === "padding-inline-end" || m[1] === "padding-right") right = v[0];
  }
  return {left, right};
};

describe("the shell stays crisp under the zoom", () => {
  // The header is set a little shorter in each step, so on screen it stays about 64px tall instead of growing with
  // the zoom; its side padding widens with the window.
  const HEADER: [number, number, number][] = [[1680, 60, 40], [2200, 58, 48], [2900, 56, 64]];
  it.each(HEADER)("from %ipx the header is %ipx tall with %ipx side padding", (min, height, pad) => {
    const rule = new RegExp(`${media(min)}[^@]*\\._header_[\\w-]*\\s*\\{[^}]*height:\\s*${height}px[^}]*\\}`);
    expect(css).toMatch(rule);
    // The header's declarations in this step, read in order: the side padding that takes effect on the left and the right
    // (one longhand at another value once passed, as did a later padding-right: 0 after the shorthand).
    const body = css.match(new RegExp(`${media(min)}[^@]*?\\._header_[\\w-]*\\s*\\{(?<body>[^}]*)\\}`))?.groups?.body ?? "";
    expect(sides(body), body).toEqual({left: `${pad}px`, right: `${pad}px`});
  });
});
