// Contract (read, do not change): pi-ui does not restyle RainbowKit's account button. A rule once capped it on phones so
// that a long ENS name would not push the network button off the screen; six review rounds in a row then found a new
// defect each (RainbowKit's display modes, its atomic classes outranking the rule, browsers without
// :has(), a balance cut or pushed out), and a pre-review of the last candidate found more, most of them RainbowKit's own
// (the dropdown icon clipped in WebKit, the shared header at 320px). The long-name case stays as on the live sites before
// the redesign; a button of pi-ui's own (ConnectButton.Custom) with a narrow-header layout is a separate task with a spec.
import {readFileSync} from "node:fs";
import {describe, expect, it} from "vitest";

const css = readFileSync("src/theme/base.css", "utf8");

describe("pi-ui base styles and RainbowKit's account button", () => {
  it("are read (the stylesheet holds its reduced-motion block)", () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
  });
  it("carry no rule for the account button", () => {
    expect(css).not.toMatch(/rk-account-button/);
  });
});
