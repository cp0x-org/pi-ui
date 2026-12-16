// @vitest-environment jsdom
// Contract of link targets in the shell (read, do not change). Interfaces decide which header and footer links open in a
// new tab; the shell renders the decision in the markup (target and rel on the anchor), on the desktop bar and in the
// phone menu alike. Before, each interface set `target` at click time from a click handler, so the phone menu's links
// carried no target and the restrictions monitor's own check "mobile menu external link" failed.
// Social links always open in a new tab.
import {cleanup, fireEvent, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it} from "vitest";
import {AppShell} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

const nav = [
  {label: "Home", href: "/"},
  {label: "Permissionless Interfaces", href: "https://pi.cp0x.com", newTab: true},
];
const footerLinks = [
  {label: "Open source", href: "https://github.com/cp0x-org/x", newTab: true},
  {label: "pi.cp0x.com", href: "https://pi.cp0x.com"},
];
const socials = [{label: "cp0x on X", href: "https://twitter.com/cp0xdotcom", icon: <svg />}];

function shell(width: number) {
  installMatchMedia(width);
  render(
    <AppShell product="Test" nav={nav} footerLinks={footerLinks} socials={socials}>
      <p>body</p>
    </AppShell>,
  );
}
const newTab = (a: HTMLElement) => a.getAttribute("target") === "_blank" && /noopener/.test(a.getAttribute("rel") ?? "") && /noreferrer/.test(a.getAttribute("rel") ?? "");

afterEach(cleanup);

describe("AppShell link targets", () => {
  it("renders newTab header links with target and rel on the desktop bar; other links have no target", () => {
    shell(1280);
    expect(newTab(screen.getByRole("link", {name: "Permissionless Interfaces"}))).toBe(true);
    expect(screen.getByRole("link", {name: "Home"}).getAttribute("target")).toBeNull();
  });

  it("renders the same targets in the phone menu", () => {
    shell(390);
    fireEvent.click(screen.getByRole("button", {name: "Menu"}));
    expect(newTab(screen.getByRole("link", {name: "Permissionless Interfaces"}))).toBe(true);
    expect(screen.getByRole("link", {name: "Home"}).getAttribute("target")).toBeNull();
  });

  it("honours newTab on footer links and always opens socials in a new tab", () => {
    shell(1280);
    expect(newTab(screen.getByRole("link", {name: "Open source"}))).toBe(true);
    expect(screen.getByRole("link", {name: "pi.cp0x.com"}).getAttribute("target")).toBeNull();
    expect(newTab(screen.getByRole("link", {name: "cp0x on X"}))).toBe(true);
  });
});
