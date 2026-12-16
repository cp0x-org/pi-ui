// @vitest-environment jsdom
// Contract of the built package (read, do not change): what dist/ ships and what the entry exports.
import {existsSync, readFileSync, readdirSync} from "node:fs";
import {join, resolve} from "node:path";
import {describe, expect, it} from "vitest";

const dist = resolve(process.cwd(), "dist");
const css = () => readFileSync(join(dist, "style.css"), "utf8");

describe("built package", () => {
  it("ships the bundle, its types, the stylesheet, four font weights and the font licence", () => {
    for (const f of ["index.js", "index.d.ts", "style.css", "OFL.txt"]) expect(existsSync(join(dist, f)), f).toBe(true);
    const files = readdirSync(dist, {recursive: true}).map(String);
    for (const w of ["Regular", "Medium", "SemiBold", "Bold"]) {
      expect(files.some((f) => new RegExp(`Cp0xGrotesk-${w}[^/]*\\.woff2$`).test(f)), w).toBe(true);
    }
  });

  it("the stylesheet carries the tokens and loads nothing remote", () => {
    const s = css();
    expect(s).toMatch(/--accent:\s*#00d4ff/i);
    expect(s).toMatch(/--bg:\s*#16161f/i);
    expect(s).toContain("Cp0xGrotesk");
    expect(s).not.toMatch(/url\(\s*["']?(https?:)?\/\//i);
    expect(s).not.toMatch(/@import/i);
  });

  it("the font stack falls back to system CJK fonts right after Cp0xGrotesk", () => {
    const m = css().match(/--font:\s*([^;}]+)[;}]/);
    expect(m, "--font is defined").not.toBeNull();
    const stack = m![1].split(",").map((f) => f.trim().replace(/^["']|["']$/g, ""));
    expect(stack.slice(0, 5)).toEqual(["Cp0xGrotesk", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC"]);
    expect(stack).toContain("system-ui");
  });

  it("exports the shared primitives and the token modules, and none of the swap-only parts", async () => {
    const mod: Record<string, unknown> = await import(join(dist, "index.js"));
    const shared = ["Text", "Icon", "Spinner", "Button", "IconButton", "LinkButton", "Card", "Glass", "Divider", "Field",
      "AmountInput", "Switch", "Skeleton", "Tag", "Badge", "Tooltip", "Sheet", "SheetHeader", "Facts", "TxReviewCard", "Chip",
      "CopyButton", "Toaster", "showToast", "useBreakpoint", "colors", "radius", "space", "shadow", "type"];
    for (const name of shared) expect(mod[name], name).toBeDefined();
    const swapOnly = ["SwapSteps", "StepDot", "VenueBadge", "venueTrustText", "AssetIcon", "TokenIcon", "ChainLogo", "TokenLogo",
      "ProviderLogo", "QrCode", "Countdown", "TokenChip", "providerLogo", "networkLogo", "tokenLogo", "Gallery"];
    for (const name of swapOnly) expect(mod[name], name).toBeUndefined();
    expect((mod.colors as Record<string, string>).accent).toBe("#00d4ff");
  });
});
