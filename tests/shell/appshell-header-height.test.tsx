// @vitest-environment jsdom
// Contract (read, do not change).
// 1. The phone menu fits under the real header: a header that wraps to two rows (wallet and network on a phone) pushed
//    the menu's last links below a short viewport, because its height assumed a 72px header. The shell measures its
//    header into --pi-shell-header-h on its root, and the menu's max-height subtracts that.
// 2. New-tab links can announce it: with labels.newTab, a header or footer link that opens a new tab gets that accessible
//    name (Ethena's old header said "Referrals (opens in a new tab)"); without it nothing changes.
import {readFileSync} from "node:fs";
import {act, cleanup, render, screen} from "@testing-library/react";
import {afterEach, beforeEach, describe, expect, it} from "vitest";
import {AppShell} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

const nav = [
  {label: "Home", href: "/"},
  {label: "cp0x Referrals", href: "https://cp0x.com", newTab: true},
];
const footerLinks = [{label: "Open source", href: "https://github.com/cp0x-org/x", newTab: true}, {label: "pi.cp0x.com", href: "https://pi.cp0x.com"}];

let observed: Element[] = [];
beforeEach(() => {
  observed = [];
  (globalThis as unknown as {ResizeObserver: unknown}).ResizeObserver = class {
    cb: () => void;
    constructor(cb: () => void) { this.cb = cb; }
    observe(el: Element) { observed.push(el); this.cb(); }
    unobserve() {}
    disconnect() {}
  };
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", {configurable: true, get() { return this.tagName === "HEADER" ? 134 : 0; }});
});
afterEach(cleanup);

describe("AppShell", () => {
  it("measures its header into --pi-shell-header-h on the shell root", async () => {
    installMatchMedia(360);
    const {container} = render(<AppShell product="Test" nav={nav}><p>body</p></AppShell>);
    await act(async () => {});
    expect(observed.some((el) => el.tagName === "HEADER")).toBe(true);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--pi-shell-header-h")).toBe("134px");
  });
  it("sizes the phone menu by the measured header, not a fixed 72px", () => {
    const css = readFileSync("src/shell/AppShell.module.css", "utf8");
    const menu = css.match(/\.menu\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(menu).toMatch(/max-height:\s*calc\(100dvh\s*-\s*var\(--pi-shell-header-h,\s*\d+px\)/);
    expect(menu).not.toMatch(/100dvh\s*-\s*72px/);
  });
  it("gives new-tab header and footer links the labels.newTab name; other links keep their text", () => {
    installMatchMedia(1280);
    render(<AppShell product="Test" nav={nav} footerLinks={footerLinks} labels={{menu: "Menu", closeMenu: "Close", nav: "Site", copied: "Copied", copyFailed: "Failed", copyAddress: (l) => `Copy ${l}`, newTab: (l) => `${l} (opens in a new tab)`}}><p>body</p></AppShell>);
    expect(screen.getByRole("link", {name: "cp0x Referrals (opens in a new tab)"}).getAttribute("target")).toBe("_blank");
    expect(screen.getByRole("link", {name: "Open source (opens in a new tab)"}).getAttribute("target")).toBe("_blank");
    expect(screen.getByRole("link", {name: "Home"}).getAttribute("aria-label")).toBeNull();
    expect(screen.getByRole("link", {name: "pi.cp0x.com"}).getAttribute("aria-label")).toBeNull();
  });
  it("without labels.newTab a new-tab link keeps its visible text as its name", () => {
    installMatchMedia(1280);
    render(<AppShell product="Test" nav={nav} footerLinks={footerLinks}><p>body</p></AppShell>);
    expect(screen.getByRole("link", {name: "cp0x Referrals"}).getAttribute("aria-label")).toBeNull();
  });
});
