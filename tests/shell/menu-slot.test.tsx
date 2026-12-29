// @vitest-environment jsdom
// A menu passed to the shell takes the place of the shell's own navigation.
import {cleanup, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it} from "vitest";
import {AppShell} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

afterEach(() => cleanup());

describe("AppShell with a menu of its own", () => {
  for (const width of [390, 1280]) {
    it(`draws the menu in the header and leaves out its own nav at ${width} px`, () => {
      installMatchMedia(width);
      render(
        <AppShell product="Morpho" nav={[{label: "Own link", href: "/own"}]} menu={<span data-testid="menu">site menu</span>}>
          <p>page body</p>
        </AppShell>,
      );
      expect(screen.getByTestId("menu").closest("header")).not.toBeNull();
      expect(screen.queryByRole("button", {name: "Menu"})).toBeNull();
      expect(screen.queryByRole("link", {name: "Own link"})).toBeNull();
    });
  }

  it("draws nothing in place of the navigation when neither is passed", () => {
    installMatchMedia(1280);
    render(
      <AppShell product="Morpho">
        <p>page body</p>
      </AppShell>,
    );
    expect(screen.getByText("page body")).toBeTruthy();
  });
});
