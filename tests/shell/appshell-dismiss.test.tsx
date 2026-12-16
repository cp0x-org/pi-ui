// @vitest-environment jsdom
// Contract of the phone menu's dismissal (read, do not change): the header is sticky, so a menu left open keeps covering
// the page — it closes when the user presses anywhere outside it, as the drawers it replaces did.
import {cleanup, fireEvent, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it} from "vitest";
import {AppShell} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

const nav = [{label: "Home", href: "/"}, {label: "Docs", href: "/docs"}];

afterEach(() => cleanup());

describe("AppShell phone menu", () => {
  it("closes when the user presses outside the menu, and stays open on presses inside it or on its button", () => {
    installMatchMedia(390);
    render(
      <AppShell product="Morpho" nav={nav}>
        <p>page body</p>
      </AppShell>,
    );
    const trigger = screen.getByRole("button", {name: "Menu"});
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    const menu = document.getElementById(trigger.getAttribute("aria-controls") ?? "");
    expect(menu).toBeTruthy();
    fireEvent.pointerDown(menu!);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.pointerDown(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    fireEvent.pointerDown(screen.getByText("page body"));
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });
});
