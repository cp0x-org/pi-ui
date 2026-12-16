import type {Components} from "@mui/material/styles";
import {colors, radius, shadow} from "../../theme/tokens.js";
import {focusRing} from "../design.js";
import {selected} from "./selection.js";

const menu = {
  backgroundColor: colors.menu,
  backgroundImage: "none",
  border: 0,
  borderRadius: radius.control,
  boxShadow: shadow.menu,
};

export const menus = {
  MuiMenu: {styleOverrides: {paper: menu}},
  MuiPopover: {
    styleOverrides: {
      paper: {
        ...menu,
        // Popover (and the Menu built on it) reads viewport coordinates that the page zoom has already
        // scaled, and the zoom then applies to them again. The paper therefore lives in unzoomed space
        // and scales its content back; the autocomplete paper comes from a Popper, which is already
        // placed in the zoomed space, and must stay untouched.
        zoom: "calc(1 / var(--ui-zoom, 1))",
        "& > *": {zoom: "var(--ui-zoom, 1)"},
      },
    },
  },
  MuiMenuItem: {
    styleOverrides: {
      root: {
        "&:hover, &.Mui-focusVisible": {backgroundColor: colors.menuHover},
        "&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible": selected,
        "&:focus-visible, &.Mui-focusVisible": {outlineOffset: -2},
      },
    },
  },
  MuiAutocomplete: {
    defaultProps: {slotProps: {popper: {placement: "bottom-start"}}},
    styleOverrides: {
      // The list popper is placed in the already-zoomed viewport space and would be scaled again, so it
      // sits in unzoomed space and scales its content back. The width comes from the field's unzoomed
      // clientWidth; widening it by the zoom matches the field on screen.
      popper: {
        zoom: "calc(1 / var(--ui-zoom, 1))",
        "& > *": {zoom: "var(--ui-zoom, 1)", width: "calc(100% * var(--ui-zoom, 1))"},
      },
      paper: menu,
      listbox: {
        "& .MuiAutocomplete-option": {
          "&:hover, &.Mui-focused, &.Mui-focusVisible": {backgroundColor: colors.menuHover},
          '&[aria-selected="true"], &[aria-selected="true"].Mui-focused, &[aria-selected="true"].Mui-focusVisible': selected,
          "&.Mui-focusVisible": {outline: focusRing, outlineOffset: -2},
        },
      },
    },
  },
  MuiTooltip: {
    styleOverrides: {
      // Same as the Autocomplete popper: the portal is placed in zoomed space, so it is unzoomed here
      // and its content is scaled back.
      popper: {
        zoom: "calc(1 / var(--ui-zoom, 1))",
        "& > *": {zoom: "var(--ui-zoom, 1)"},
      },
      tooltip: {
        backgroundColor: colors.menu,
        color: colors.ink,
        borderRadius: radius.chip,
        boxShadow: shadow.menu,
      },
      arrow: {color: colors.menu},
    },
  },
} satisfies Components;
