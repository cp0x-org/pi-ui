// @vitest-environment jsdom
// Dropdown entries of the header: a labelled button with a chevron that opens its links.
import {act, cleanup, fireEvent, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {AppShell, cp0xNav} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

const nav = [
  {label: "Home", href: "/"},
  {label: "Tools", items: [{label: "Wrap", href: "https://wrap.cp0x.com", newTab: true}, {label: "Swap", href: "https://swap.cp0x.com"}]},
  {label: "Dashboards", items: [{label: "DAO", href: "https://dao.cp0x.com"}]},
];

afterEach(() => cleanup());

function renderShell(width: number) {
  installMatchMedia(width);
  render(
    <AppShell product="Morpho" nav={nav}>
      <p>page body</p>
    </AppShell>,
  );
}

describe("AppShell dropdown entries", () => {
  it("opens a desktop dropdown on click, with a chevron, and closes it on Escape or an outside press", () => {
    renderShell(1280);
    const trigger = screen.getByRole("button", {name: "Tools"});
    expect(trigger.querySelector("svg")).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("link", {name: "Wrap"})).toBeNull();

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", {name: "Wrap"}).getAttribute("target")).toBe("_blank");
    expect(screen.getByRole("link", {name: "Swap"}).getAttribute("target")).toBeNull();

    fireEvent.keyDown(window, {key: "Escape"});
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    fireEvent.pointerDown(screen.getByText("page body"));
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("keeps one desktop dropdown open at a time", () => {
    renderShell(1280);
    const tools = screen.getByRole("button", {name: "Tools"});
    const dashboards = screen.getByRole("button", {name: "Dashboards"});
    fireEvent.click(tools);
    fireEvent.pointerDown(dashboards);
    fireEvent.click(dashboards);
    expect(tools.getAttribute("aria-expanded")).toBe("false");
    expect(dashboards.getAttribute("aria-expanded")).toBe("true");
  });

  it("expands a group inside the phone menu and closes the menu when a link is chosen", () => {
    renderShell(390);
    const menuButton = screen.getByRole("button", {name: "Menu"});
    fireEvent.click(menuButton);
    const tools = screen.getByRole("button", {name: "Tools"});
    expect(screen.queryByRole("link", {name: "Wrap"})).toBeNull();
    fireEvent.click(tools);
    expect(tools.getAttribute("aria-expanded")).toBe("true");
    expect(menuButton.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(screen.getByRole("button", {name: "Dashboards"}));
    expect(tools.getAttribute("aria-expanded")).toBe("false");

    const link = screen.getByRole("link", {name: "DAO"});
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(menuButton.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("AppShell dropdown hover", () => {
  it("opens under the mouse, survives a mouse click, and closes shortly after the mouse leaves", () => {
    vi.useFakeTimers();
    try {
      renderShell(1280);
      const trigger = screen.getByRole("button", {name: "Tools"});
      const group = trigger.parentElement!;
      fireEvent.pointerEnter(group, {pointerType: "mouse"});
      expect(trigger.getAttribute("aria-expanded")).toBe("true");

      fireEvent.pointerDown(trigger, {pointerType: "mouse"});
      fireEvent.click(trigger);
      expect(trigger.getAttribute("aria-expanded")).toBe("true");

      fireEvent.pointerLeave(group, {pointerType: "mouse"});
      expect(trigger.getAttribute("aria-expanded")).toBe("true");
      fireEvent.pointerEnter(group, {pointerType: "mouse"});
      act(() => void vi.advanceTimersByTime(500));
      expect(trigger.getAttribute("aria-expanded")).toBe("true");

      fireEvent.pointerLeave(group, {pointerType: "mouse"});
      act(() => void vi.advanceTimersByTime(500));
      expect(trigger.getAttribute("aria-expanded")).toBe("false");
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows an icon tile and a description for a rich link, and a letter when the image fails", () => {
    installMatchMedia(1280);
    render(
      <AppShell product="Morpho" nav={[{label: "Tools", items: [{label: ".gwei", href: "https://gwei.cp0x.com", icon: "https://cp0x.com/uploads/icons/gwei.svg", description: "An ownerless namespace"}]}]}>
        <p>page body</p>
      </AppShell>,
    );
    fireEvent.click(screen.getByRole("button", {name: "Tools"}));
    const link = screen.getByRole("link", {name: /\.gwei/});
    expect(link.textContent).toContain("An ownerless namespace");
    const image = link.querySelector("img")!;
    expect(image.getAttribute("src")).toBe("https://cp0x.com/uploads/icons/gwei.svg");
    fireEvent.error(image);
    expect(link.querySelector("img")).toBeNull();
    expect(link.textContent).toContain("G");
  });
});

describe("cp0xNav", () => {
  it("lists the four shared dropdowns, with cp0x.com first under Explore cp0x", () => {
    const groups = cp0xNav("en");
    expect(groups.map((group) => group.label)).toEqual(["Permissionless", "Tools", "Dashboards", "Explore cp0x"]);
    expect(groups[3].items[0]).toMatchObject({label: "cp0x", href: "https://cp0x.com", newTab: true});
    expect(groups[0].items[0]).toEqual({label: "Aave", href: "https://aave.cp0x.com", newTab: true, icon: "https://cp0x.com/uploads/icons/aave.svg"});
    expect(groups[1].items[0].description).toBe("Wrap and unwrap native tokens into their wrapped versions");
  });

  it("translates by the language part of a locale and falls back to English", () => {
    expect(cp0xNav("zh-CN")[1].label).toBe("工具");
    expect(cp0xNav("ru")[1].label).toBe("Инструменты");
    expect(cp0xNav("de")[1].label).toBe("Tools");
    expect(cp0xNav()[1].label).toBe("Tools");
  });
});
