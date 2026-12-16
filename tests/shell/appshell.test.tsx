// @vitest-environment jsdom
// Contract of the shared header and footer (read, do not change).
import {cleanup, fireEvent, render, screen, within} from "@testing-library/react";
import {readdirSync, readFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {afterEach, describe, expect, it, vi} from "vitest";
import {AppShell} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

const nav = [
  {label: "Home", href: "https://pi.cp0x.com/"},
  {label: "Permissionless Interfaces", href: "https://pi.cp0x.com/#interfaces", active: true},
  {label: "cp0x Referrals", href: "https://cp0x.com/"},
];
const footerLinks = [{label: "Open source", href: "https://github.com/cp0x-org"}, {label: "Licences", href: "#licences"}];
const donate = [
  {label: "ETH", address: "0xD0nate0000000000000000000000000000000001"},
  {label: "BTC", address: "3D0nateBtc00000000000000000000001"},
];
const socials = [
  {label: "Telegram", href: "https://t.me/cp0xdotcom", icon: <span>tg</span>},
  {label: "X", href: "https://x.com/cp0xdotcom", icon: <span>xx</span>},
];

function shell(width: number) {
  const viewport = installMatchMedia(width);
  render(
    <AppShell product="Sky" nav={nav} actions={<button type="button">Connect wallet</button>} footerLinks={footerLinks} donate={donate} socials={socials}>
      <p>page body</p>
    </AppShell>,
  );
  return viewport;
}

afterEach(() => cleanup());

describe("AppShell", () => {
  it("shows the cp0x wordmark with the product, the nav links and the app's own controls", () => {
    const viewport = shell(1280);
    const header = screen.getByRole("banner");
    // The wordmark is the official cp0x logo (an inline SVG named "cp0x"), not text set in the font.
    // Found as the image, not by link name: a nav label may contain "cp0x" too ("cp0x Referrals").
    const logo = within(header).getByRole("img", {name: "cp0x"});
    expect(logo.tagName.toLowerCase()).toBe("svg");
    expect(logo.closest("a")?.getAttribute("href")).toBe("/");
    expect(header.textContent).toContain("Sky");
    for (const link of nav) expect(within(header).getByRole("link", {name: link.label}).getAttribute("href")).toBe(link.href);
    expect(within(header).getByRole("link", {name: "Permissionless Interfaces"}).getAttribute("aria-current")).toBe("page");
    expect(within(header).getByRole("link", {name: "Home"}).getAttribute("aria-current")).toBeNull();
    expect(within(header).getByRole("button", {name: "Connect wallet"})).toBeTruthy();
    expect(screen.getByText("page body")).toBeTruthy();
    viewport.restore();
  });

  it("the footer is one row: links, full donation addresses that copy on click, socials without dots between them", () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {value: {writeText}, configurable: true});
    const viewport = shell(1280);
    const footer = screen.getByRole("contentinfo");
    expect(footer.children.length, "one row").toBe(1);
    const row = footer.children[0] as HTMLElement;
    expect(within(row).getByRole("link", {name: "Open source"}).getAttribute("href")).toBe(footerLinks[0]!.href);
    expect(row.textContent).toContain("·");
    expect(row.textContent, "the address is shown in full").toContain(donate[0]!.address);
    expect(row.textContent).not.toContain("…");
    expect(row.textContent!.replace(/\s+/g, " "), "a middle dot between the donation addresses").toMatch(/0001\s*·\s*BTC/);
    expect(within(row).queryByRole("button", {name: /^copy/i}), "no separate copy icon").toBeNull();
    fireEvent.click(within(row).getByText(donate[0]!.address));
    expect(writeText).toHaveBeenCalledWith(donate[0]!.address);
    expect(within(row).getByRole("link", {name: "Telegram"}).getAttribute("href")).toBe(socials[0]!.href);
    expect(row.textContent!.replace(/\s+/g, ""), "no dot between social icons").not.toContain("tg·xx");
    viewport.restore();
  });

  it("on a phone the nav folds into a menu button that opens it, the app's controls stay", () => {
    const viewport = shell(375);
    const header = screen.getByRole("banner");
    expect(within(header).queryByRole("link", {name: "Home"})).toBeNull();
    const menu = within(header).getByRole("button", {name: /menu/i});
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(menu);
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", {name: "Home"}).getAttribute("href")).toBe(nav[0]!.href);
    expect(within(header).getByRole("button", {name: "Connect wallet"})).toBeTruthy();
    viewport.restore();
  });

  it("does not depend on MUI (pi-safe uses it without MUI)", () => {
    const dir = resolve(process.cwd(), "src/shell");
    const files = readdirSync(dir, {recursive: true}).map(String).filter((f) => /\.(ts|tsx|css)$/.test(f));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) expect(readFileSync(join(dir, f), "utf8"), f).not.toMatch(/@mui\//);
  });
});
