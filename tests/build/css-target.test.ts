// Contract (read, do not change): the interfaces build with Vite 6, whose default target reaches Safari 14, while
// pi-ui's Vite 8 wrote its media queries in range syntax ((width<=599px)), which Safari reads only from 16.4: on
// iOS 14 to 16.3 every breakpoint of the shell was dropped. The stylesheet is built for the interfaces' browsers,
// iOS Safari named among them: with desktop Safari alone the build dropped -webkit-text-size-adjust, and iOS would
// inflate the text of a phone turned on its side. With Safari 14.0 in the targets the build turned inset-inline-end
// into left/right rules picked by :lang(), wrong for a page whose language and direction differ (a browser
// translation into Arabic keeps the left-to-right layout); Safari 14.1 and iOS 14.5 have logical properties, so the
// floor starts there and the build keeps them as written.
import {readFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {describe, expect, it} from "vitest";

const css = readFileSync(join(resolve(process.cwd(), "dist"), "style.css"), "utf8");
const media = [...css.matchAll(/@media([^{]+)\{/g)].map((m) => m[1].replace(/\s+/g, ""));

describe("pi-ui's stylesheet reaches the interfaces' browsers", () => {
  it("has the shell's media queries to check", () => {
    expect(media.length).toBeGreaterThanOrEqual(10);
  });
  it("writes no media query in range syntax", () => {
    expect(media.filter((q) => /\((?:width|height)[<>]/.test(q))).toEqual([]);
  });
  it("keeps the breakpoints as min-width and max-width", () => {
    for (const q of ["(max-width:599px)", "(min-width:640px)", "(min-width:1024px)", "(min-width:1680px)", "(min-width:2200px)"]) {
      expect(media, q).toContain(q);
    }
  });
  it("keeps logical properties as written: no :lang() guesses of the text direction", () => {
    expect(css).not.toMatch(/:lang\(/);
    expect(css).toMatch(/inset-inline-end:\s*0/);
  });
  it("keeps -webkit-text-size-adjust on iOS", () => {
    expect(css).toMatch(/-webkit-text-size-adjust:\s*100%/);
  });
});
