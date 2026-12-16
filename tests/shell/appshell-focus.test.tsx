// @vitest-environment jsdom
// Contract of the phone menu and keyboard focus (read, do not change): the open menu covers the page, so when keyboard
// focus leaves it (Tab past the last link, or focus moved anywhere outside the menu and its button) the menu closes and
// focus stays where the user moved it. Focus moving between the menu's links or onto its button leaves it open.
import {act, cleanup, fireEvent, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it} from "vitest";
import {AppShell} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

const nav = [{label: "Home", href: "/"}, {label: "Docs", href: "/docs"}];

afterEach(() => cleanup());

describe("AppShell phone menu and keyboard focus", () => {
  it("closes when focus moves outside the menu and its button, and leaves focus there", () => {
    installMatchMedia(390);
    render(
      <AppShell product="Morpho" nav={nav}>
        <button type="button">Outside</button>
      </AppShell>,
    );
    const trigger = screen.getByRole("button", {name: "Menu"});
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const menu = document.getElementById(trigger.getAttribute("aria-controls") ?? "");
    expect(menu).toBeTruthy();
    const links = Array.from(menu!.querySelectorAll("a"));
    expect(links.length).toBeGreaterThan(1);

    act(() => links[0].focus());
    expect(document.activeElement).toBe(links[0]);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    act(() => links[links.length - 1].focus());
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    act(() => trigger.focus());
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    const outside = screen.getByRole("button", {name: "Outside"});
    act(() => outside.focus());
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(outside);
  });
});
