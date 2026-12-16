// @vitest-environment jsdom
// Contract of the compact header (read, do not change). With the navigation at 15px the full header no longer fits a
// tablet: at 720px Sky's product name collapsed to "S…" and the longer links wrapped. Below the
// desktop edge (1024px) the header is the compact one — wordmark, product, the interface's controls and the menu button —
// on phones and tablets alike; the links live in the menu. From 1024px the links are on the bar.
import {cleanup, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it} from "vitest";
import {AppShell} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

const nav = [
  {label: "Home", href: "/"},
  {label: "Permissionless Interfaces", href: "https://pi.cp0x.com"},
  {label: "cp0x Referrals", href: "https://cp0x.com"},
];

function shell(width: number) {
  installMatchMedia(width);
  render(
    <AppShell product="Restrictions Monitor" nav={nav}>
      <p>body</p>
    </AppShell>,
  );
}

afterEach(cleanup);

describe("AppShell compact header below the desktop edge", () => {
  for (const width of [640, 720, 900, 1023]) {
    it(`at ${width}px shows the menu button and keeps the links out of the bar`, () => {
      shell(width);
      expect(screen.getByRole("button", {name: "Menu"})).toBeTruthy();
      // The only navigation landmark is the (closed) menu; its links are hidden until it opens.
      expect(screen.queryAllByRole("link", {name: "Permissionless Interfaces"})).toHaveLength(0);
    });
  }

  it("at 1024px puts the links on the bar and shows no menu button", () => {
    shell(1024);
    expect(screen.getByRole("link", {name: "Permissionless Interfaces"})).toBeTruthy();
    expect(screen.queryByRole("button", {name: "Menu"})).toBeNull();
  });
});
