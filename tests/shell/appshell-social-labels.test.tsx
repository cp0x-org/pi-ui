// @vitest-environment jsdom
// Contract (read, do not change). Social links always open a new tab, so with
// labels.newTab their accessible name is labels.newTab(label), like every other new-tab link; without it, the label.
import {cleanup, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it} from "vitest";
import {AppShell} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

const socials = [{label: "cp0x on X", href: "https://twitter.com/cp0xdotcom", icon: <svg />}];
const labels = {menu: "Menu", closeMenu: "Close", nav: "Site", copied: "Copied", copyFailed: "Failed", copyAddress: (l: string) => `Copy ${l}`};

afterEach(cleanup);

describe("AppShell social links", () => {
  it("announce the new tab with labels.newTab", () => {
    installMatchMedia(1280);
    render(<AppShell product="Test" nav={[]} socials={socials} labels={{...labels, newTab: (l) => `${l} (opens in a new tab)`}}><p>body</p></AppShell>);
    const link = screen.getByRole("link", {name: "cp0x on X (opens in a new tab)"});
    expect(link.getAttribute("target")).toBe("_blank");
  });
  it("keep their label as the name without labels.newTab", () => {
    installMatchMedia(1280);
    render(<AppShell product="Test" nav={[]} socials={socials} labels={labels}><p>body</p></AppShell>);
    expect(screen.getByRole("link", {name: "cp0x on X"}).getAttribute("target")).toBe("_blank");
  });
});
