// Contract of menus and tooltips under the wide-screen zoom (read, do not change). From 1680px the root carries CSS zoom
// (--ui-zoom). MUI places portal menus with viewport coordinates that are already zoomed, and the zoom applies to them
// again: at 2574px the language menu (Popover) opened beyond the right edge, a filter list (Autocomplete popper) sat 112px
// right and 42px below its field, a tooltip 161px off its icon. Each portal surface therefore sits in unzoomed space
// (zoom 1 / --ui-zoom) and scales its content back (zoom --ui-zoom). The Autocomplete list also takes its width from the
// field's unzoomed clientWidth, so its paper is widened by the zoom and the list is aligned to the field's start.
// Measured in Chromium at 1280/1920/2574px: menu, list and tooltip land on their anchors. The plain Popper
// is left alone: a Popper rendered inside the page (disablePortal) moved off-screen under the compensation.
import {describe, expect, it} from "vitest";
import {createPiTheme} from "../../src/mui";

const theme = createPiTheme();
const flat = (v: unknown) => String(v).replace(/\s+/g, "");
type Style = Record<string, unknown>;
const child = (style: Style | undefined) => style?.["& > *"] as Style | undefined;

describe("portal menus and tooltips under the wide-screen zoom", () => {
  it("places the Popover paper in unzoomed space and scales its content back", () => {
    const paper = theme.components?.MuiPopover?.styleOverrides?.paper as Style;
    expect(flat(paper?.zoom)).toBe("calc(1/var(--ui-zoom,1))");
    expect(flat(child(paper)?.zoom)).toBe("var(--ui-zoom,1)");
  });

  it("places the Autocomplete popper in unzoomed space, scales and widens its paper, and aligns it to the field's start", () => {
    const popper = theme.components?.MuiAutocomplete?.styleOverrides?.popper as Style;
    expect(flat(popper?.zoom)).toBe("calc(1/var(--ui-zoom,1))");
    expect(flat(child(popper)?.zoom)).toBe("var(--ui-zoom,1)");
    expect(flat(child(popper)?.width)).toBe("calc(100%*var(--ui-zoom,1))");
    const slotProps = theme.components?.MuiAutocomplete?.defaultProps?.slotProps as {popper?: {placement?: string}} | undefined;
    expect(slotProps?.popper?.placement).toBe("bottom-start");
  });

  it("does not compensate the Autocomplete paper a second time", () => {
    const paper = theme.components?.MuiAutocomplete?.styleOverrides?.paper as Style;
    expect(paper?.zoom).toBeUndefined();
    expect(child(paper)).toBeUndefined();
  });

  it("places the Tooltip popper in unzoomed space and scales the tooltip back", () => {
    const popper = theme.components?.MuiTooltip?.styleOverrides?.popper as Style;
    expect(flat(popper?.zoom)).toBe("calc(1/var(--ui-zoom,1))");
    expect(flat(child(popper)?.zoom)).toBe("var(--ui-zoom,1)");
  });

  it("leaves the plain Popper alone", () => {
    expect(theme.components?.MuiPopper?.styleOverrides).toBeUndefined();
  });
});
