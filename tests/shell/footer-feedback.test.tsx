// @vitest-environment jsdom
// Contract of the footer's copy feedback on narrow screens (read, do not change). The donation address is a footer item
// that never wraps, so a status appended after the full address ran past the right edge of a phone: at 320px a failed
// copy said so off-screen, at 375px most of it was cut. Now the status of
// an address sits on its own line under it, wrapping, so it is read where it appears; on phones the address itself may
// wrap rather than push the footer sideways (it is never shortened).
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {act, cleanup, fireEvent, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it} from "vitest";
import {AppShell} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

const css = readFileSync(resolve(process.cwd(), "src/shell/AppShell.module.css"), "utf8");
const flat = (s: string) => s.replace(/\s+/g, " ");
/** Body of the first rule for `selector` at the top level of the sheet (outside any @media). */
const topRule = (selector: string) => {
  const top = css.replace(/@media[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, "");
  const m = new RegExp(`(^|\\n|\\})\\s*${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`).exec(top);
  return m ? flat(m[2]) : "";
};
/** Body of the rule for `selector` inside the phone media query (max-width 599px). */
const phoneRule = (selector: string) => {
  const media = /@media\s*\(max-width:\s*599px\)\s*\{((?:[^{}]*\{[^}]*\})*)\s*\}/.exec(css)?.[1] ?? "";
  const m = new RegExp(`(^|\\}|\\s)${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`).exec(media);
  return m ? flat(m[2]) : "";
};

const nav = [{label: "Home", href: "/"}];
const donate = [{label: "ETH", address: "0x4c82cfF7398f3D43b36e41B10fF6F42b14DD9385"}];
const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
afterEach(() => {
  cleanup();
  window.getSelection()?.removeAllRanges();
  if (original) Object.defineProperty(navigator, "clipboard", original);
  else delete (navigator as unknown as Record<string, unknown>).clipboard;
});

describe("footer copy feedback stays on screen", () => {
  it("wraps an address and its status in one flex group that may break into lines", () => {
    const donation = topRule(".donation");
    expect(donation).toMatch(/display:\s*inline-flex/);
    expect(donation).toMatch(/flex-wrap:\s*wrap/);
    expect(donation).toMatch(/max-width:\s*100%/);
  });

  it("puts a failed copy on its own wrapping line under the address", () => {
    const failed = topRule(".copyFailed:not(:empty)");
    expect(failed).toMatch(/flex-basis:\s*100%/);
    expect(failed).toMatch(/white-space:\s*normal/);
  });

  it("on phones puts every status on its own line and lets the address wrap instead of scrolling the footer", () => {
    expect(phoneRule(".copied:not(:empty)")).toMatch(/flex-basis:\s*100%/);
    expect(phoneRule(".footerItem")).toMatch(/white-space:\s*normal/);
    expect(phoneRule(".address")).toMatch(/overflow-wrap:\s*anywhere/);
  });

  it("renders the status inside the address group, after a failed copy too", async () => {
    installMatchMedia(320);
    Object.defineProperty(navigator, "clipboard", {value: undefined, configurable: true});
    render(
      <AppShell product="Sky" nav={nav} donate={donate}>
        <p>body</p>
      </AppShell>,
    );
    const button = screen.getByRole("button", {name: donate[0].address});
    await act(async () => {
      fireEvent.click(button);
    });
    const status = screen.getByRole("status");
    expect(status.textContent).not.toBe("");
    const group = button.parentElement!;
    expect(group.contains(status)).toBe(true);
    expect(group.className).toMatch(/donation/);
  });
});
