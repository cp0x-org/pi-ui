// Contract (read, do not change). Navigation is never smaller than body text: the header links take a dedicated step
// above it, type.nav = 15px. Interfaces use the same token for their own section tabs.
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {describe, expect, it} from "vitest";
import {type} from "../../src/theme/tokens";

const css = readFileSync(resolve(process.cwd(), "src/shell/AppShell.module.css"), "utf8");
const tokensCss = readFileSync(resolve(process.cwd(), "src/theme/tokens.css"), "utf8");
const rule = (selector: string) => {
  const m = new RegExp(`(^|\\n)${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`).exec(css);
  return m ? m[2] : "";
};

describe("primary navigation size", () => {
  it("has a nav step of 15px, above body text", () => {
    const nav = (type as Record<string, {size: number; weight: number}>).nav;
    expect(nav?.size).toBe(15);
    expect(nav?.size).toBeGreaterThan(type.body.size);
    expect(tokensCss).toMatch(/--t-nav-size:\s*15px;/);
  });

  it("sets the header links in the nav size, on the desktop bar and in the phone menu", () => {
    expect(rule(".navLink")).toMatch(/font-size:\s*var\(--t-nav-size\)/);
    const menu = rule(".menu .navLink");
    expect(menu === "" || !/font-size:\s*var\(--t-(small|meta|caps|tag)-size\)/.test(menu)).toBe(true);
  });
});
