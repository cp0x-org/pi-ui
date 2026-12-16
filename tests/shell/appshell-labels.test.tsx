// @vitest-environment jsdom
// Contract of the shell's labels and copy feedback (read, do not change): interfaces pass their own translated labels,
// and a donation address that could not be copied says so and is selected for a manual copy — a silent failure would
// leave an older address in the clipboard.
import {act, cleanup, fireEvent, render, screen} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {AppShell} from "../../src/shell";
import {installMatchMedia} from "../ui/matchMedia";

const nav = [{label: "Home", href: "/"}];
const donate = [{label: "ETH", address: "0xD0nate0000000000000000000000000000000001"}];
const labels = {
  menu: "打开导航菜单",
  closeMenu: "关闭导航菜单",
  nav: "站点链接",
  copied: "已复制",
  copyFailed: "复制地址失败",
  copyAddress: (label: string) => `复制 ${label} 地址`,
};

function shell(width: number, withLabels = true) {
  installMatchMedia(width);
  render(
    <AppShell product="Morpho" nav={nav} donate={donate} {...(withLabels ? {labels} : {})}>
      <p>body</p>
    </AppShell>,
  );
}

function setClipboard(value: unknown) {
  Object.defineProperty(navigator, "clipboard", {value, configurable: true});
}

const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
afterEach(() => {
  cleanup();
  window.getSelection()?.removeAllRanges();
  if (original) Object.defineProperty(navigator, "clipboard", original);
  else delete (navigator as unknown as Record<string, unknown>).clipboard;
});

async function clickAddress() {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", {name: donate[0].address}));
  });
}

describe("AppShell labels and copy feedback", () => {
  it("names the menu button and the navigation landmarks with the given labels", () => {
    shell(390);
    fireEvent.click(screen.getByRole("button", {name: labels.menu}));
    expect(screen.getByRole("button", {name: labels.closeMenu})).toBeTruthy();
    expect(screen.getAllByRole("navigation", {name: labels.nav}).length).toBeGreaterThan(0);
    expect(screen.queryAllByRole("navigation", {name: "Primary"})).toHaveLength(0);
  });

  it("keeps the English defaults when no labels are given", () => {
    shell(390, false);
    expect(screen.getByRole("button", {name: "Menu"})).toBeTruthy();
  });

  it("titles the address button and reports a successful copy with the given labels", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({writeText});
    shell(1280);
    expect(screen.getByRole("button", {name: donate[0].address}).getAttribute("title")).toBe(labels.copyAddress("ETH"));
    await clickAddress();
    expect(writeText).toHaveBeenCalledWith(donate[0].address);
    expect(screen.getByRole("status").textContent).toBe(labels.copied);
  });

  it("says the copy failed and selects the address when there is no clipboard", async () => {
    setClipboard(undefined);
    shell(1280);
    await clickAddress();
    expect(screen.getByRole("status").textContent).toBe(labels.copyFailed);
    expect(window.getSelection()?.toString()).toBe(donate[0].address);
  });

  it("says the copy failed and selects the address when the clipboard rejects the write", async () => {
    setClipboard({writeText: vi.fn().mockRejectedValue(new Error("denied"))});
    shell(1280);
    await clickAddress();
    expect(screen.getByRole("status").textContent).toBe(labels.copyFailed);
    expect(window.getSelection()?.toString()).toBe(donate[0].address);
  });
});
