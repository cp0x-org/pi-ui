// Contract (read, do not change): the wallet modal of RainbowKit in pi colours, font and forms.
import {describe, expect, it} from "vitest";
import {piRainbowTheme} from "../../src/rainbowkit";
import {colors} from "../../src/theme/tokens";

describe("piRainbowTheme", () => {
  it("takes the accent, the sheet fill, the font and the radii from the tokens", () => {
    expect(piRainbowTheme.colors.accentColor).toBe(colors.accent);
    expect(piRainbowTheme.colors.accentColorForeground).toBe(colors.onAccent);
    expect(piRainbowTheme.colors.modalBackground).toBe(colors.bg);
    expect(piRainbowTheme.fonts.body.startsWith('"Cp0xGrotesk"') || piRainbowTheme.fonts.body.startsWith("Cp0xGrotesk")).toBe(true);
    expect(piRainbowTheme.radii.modal).toBe("20px");
    expect(piRainbowTheme.radii.actionButton).toBe("14px");
  });
});
