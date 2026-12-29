// @vitest-environment jsdom
// The top menu of cp0x.com in the shell: its links, the "More" panel and the phone drawer.
import {act, cleanup, fireEvent, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {AppShell} from "../../src/shell";
import {siteMenu} from "../../src/site-menu/menu";
import {installMatchMedia} from "../ui/matchMedia";

afterEach(() => cleanup());

function renderShell(width: number, locale?: string) {
  installMatchMedia(width);
  render(
    <AppShell product="Morpho" siteMenu={{locale}}>
      <p>page body</p>
    </AppShell>,
  );
}

describe("site menu data", () => {
  it("lists the site's header links in order and resolves pages against cp0x.com", () => {
    const menu = siteMenu("en");
    expect(menu.links.map((link) => link.label)).toEqual(["Deals", "For Projects", "Reports", "Permissionless Interfaces", "Delegations", "Staking"]);
    expect(menu.links.map((link) => link.href)).toEqual([
      "https://cp0x.com/",
      "https://cp0x.com/forprojects",
      "https://cp0x.com/docs/reports/2025",
      "https://pi.cp0x.com",
      "https://cp0x.com/delegations",
      "https://cp0x.com/staking",
    ]);
    expect(menu.more).toBe("More");
    expect(menu.explore.sections.map((section) => section.title)).toEqual(["Permissionless", "Tools", "Dashboards", "Resources"]);
  });

  it("prefixes the site's pages with the language and translates the labels", () => {
    const menu = siteMenu("zh-CN");
    expect(menu.more).toBe("更多");
    expect(menu.links[5]).toMatchObject({label: "质押", href: "https://cp0x.com/zh/staking", external: false});
    expect(menu.links[0].href).toBe("https://cp0x.com/zh");
    expect(menu.links[3]).toMatchObject({href: "https://pi.cp0x.com", external: true});
    const mediaKit = menu.explore.sections[3].items.find((item) => item.id === "mediaKit");
    expect(mediaKit?.href).toBe("https://cp0x.com/zh/about#media-kit");
  });

  it("gives relative links and icons to the site itself", () => {
    const menu = siteMenu("en", {origin: ""});
    expect(menu.links[1].href).toBe("/forprojects");
    expect(menu.links[0].href).toBe("/");
    expect(menu.explore.sections[0].items[0].icon).toBe("/uploads/icons/aave.svg");
  });
});

describe("AppShell with the site menu", () => {
  it("draws the header links and opens the panel on hover, closing it 160 ms after the pointer leaves", () => {
    vi.useFakeTimers();
    renderShell(1280);
    expect(screen.getByRole("link", {name: "Deals"}).getAttribute("href")).toBe("https://cp0x.com/");
    expect(screen.getByRole("link", {name: "Staking"}).getAttribute("target")).toBe("_blank");
    const more = screen.getByRole("button", {name: "More"});
    const panel = document.querySelector(".more-menu")!;
    expect(panel.classList.contains("is-open")).toBe(false);
    fireEvent.mouseEnter(more.parentElement!);
    expect(panel.classList.contains("is-open")).toBe(true);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    expect(panel.querySelectorAll("a.more-menu__link").length).toBe(25);
    fireEvent.mouseLeave(more.parentElement!);
    fireEvent.mouseEnter(panel);
    act(() => void vi.advanceTimersByTime(500));
    expect(panel.classList.contains("is-open")).toBe(true);
    fireEvent.mouseLeave(panel);
    act(() => void vi.advanceTimersByTime(159));
    expect(panel.classList.contains("is-open")).toBe(true);
    act(() => void vi.advanceTimersByTime(1));
    expect(panel.classList.contains("is-open")).toBe(false);
    vi.useRealTimers();
  });

  it("toggles the panel on click and closes it on Escape", () => {
    renderShell(1280);
    const more = screen.getByRole("button", {name: "More"});
    fireEvent.click(more);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(window, {key: "Escape"});
    expect(more.getAttribute("aria-expanded")).toBe("false");
  });

  it("shows the burger on a phone and the links with the tabbed panel in the drawer", () => {
    renderShell(390, "ru");
    expect(screen.queryByRole("link", {name: "Проекты"})).toBeNull();
    const burger = screen.getByRole("button", {name: "Ещё"});
    fireEvent.click(burger);
    expect(screen.getByRole("link", {name: "Стейкинг"}).getAttribute("href")).toBe("https://cp0x.com/ru/staking");
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["Permissionless", "Инструменты", "Dashboards", "Ресурсы"]);
    fireEvent.click(screen.getByRole("tab", {name: "Инструменты"}));
    expect(screen.getByRole("link", {name: /Wrap/})).toBeTruthy();
    fireEvent.click(burger);
    expect(document.querySelector(".mobile-nav")).toBeNull();
  });

  it("carries the keyboard into the drawer and back: Enter, Tab, Escape", () => {
    renderShell(800);
    const burger = screen.getByRole("button", {name: "More"});
    burger.focus();
    fireEvent.keyDown(burger, {key: "Enter"});
    expect(document.querySelector(".mobile-nav")).not.toBeNull();
    expect(document.documentElement.style.overflow).toBe("hidden");

    fireEvent.keyDown(burger, {key: "Tab"});
    const deals = screen.getByRole("link", {name: "Deals"});
    expect(document.activeElement).toBe(deals);

    // Tab past either end of the drawer comes back to the burger.
    fireEvent.keyDown(deals, {key: "Tab", shiftKey: true});
    expect(document.activeElement).toBe(burger);
    const stops = document.querySelectorAll<HTMLElement>(".mobile-nav a[href], .mobile-nav button");
    const last = stops[stops.length - 1];
    last.focus();
    fireEvent.keyDown(last, {key: "Tab"});
    expect(document.activeElement).toBe(burger);

    deals.focus();
    fireEvent.keyDown(deals, {key: "Escape"});
    expect(document.querySelector(".mobile-nav")).toBeNull();
    expect(burger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(burger);
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("leaves out the interface's own nav and its phone menu button", () => {
    installMatchMedia(390);
    render(
      <AppShell product="Morpho" nav={[{label: "Own link", href: "/own"}]} siteMenu={{}}>
        <p>page body</p>
      </AppShell>,
    );
    expect(screen.queryByRole("button", {name: "Menu"})).toBeNull();
    expect(screen.queryByRole("link", {name: "Own link"})).toBeNull();
  });
});
