import {colors, type} from "../theme/tokens.js";
import type {TypeVariant} from "../theme/tokens.js";

export const fontFamily = '"Cp0xGrotesk", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// These two fills are defined in tokens.css.
export const amberBg = "rgba(224, 168, 60, 0.1)";
export const orangeBg = "rgba(242, 134, 91, 0.12)";
export const redBg = "rgba(255, 92, 111, 0.12)";

export const focusRing = `2px solid ${colors.accent}`;

export function textStyle(variant: TypeVariant) {
  const token = type[variant];
  return {
    fontFamily,
    fontSize: `${token.size}px`,
    fontWeight: token.weight,
    letterSpacing: `${token.tracking}px`,
    lineHeight: "lineHeight" in token ? `${token.lineHeight}px` : 1.28,
    textTransform: "upper" in token ? "uppercase" as const : "none" as const,
  };
}
