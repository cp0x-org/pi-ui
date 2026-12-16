import type {Components} from "@mui/material/styles";
import {colors, radius} from "../../theme/tokens.js";
import {focusRing} from "../design.js";

export const selected = {
  color: colors.accent,
  backgroundColor: colors.accentBg,
  boxShadow: `inset 0 0 0 1px ${colors.accentBorder}`,
};

const selectionControl = {
  color: colors.muted,
  border: 0,
  borderRadius: radius.control,
  // Muted text on the hover fill is below 4.5:1, so brighten it.
  "&:hover": {backgroundColor: colors.menuHover, color: colors.ink2},
  "&.Mui-selected, &.Mui-selected:hover": selected,
  "&.Mui-disabled": {color: colors.muted, border: 0},
};

export const selection = {
  MuiTabs: {
    styleOverrides: {
      root: {border: 0},
      indicator: {display: "none"},
      list: {gap: 4},
    },
  },
  MuiTab: {
    styleOverrides: {
      root: {
        ...selectionControl,
        "&:focus-visible, &.Mui-focusVisible": {outlineOffset: -2},
      },
    },
  },
  MuiToggleButtonGroup: {
    styleOverrides: {
      root: {border: 0, gap: 4},
      grouped: {border: 0, borderRadius: radius.control, margin: 0},
      firstButton: {borderRadius: radius.control},
      middleButton: {"&, &.Mui-disabled": {border: 0, borderRadius: radius.control, margin: 0}},
      lastButton: {"&, &.Mui-disabled": {border: 0, borderRadius: radius.control, margin: 0}},
    },
  },
  MuiToggleButton: {
    styleOverrides: {root: selectionControl},
  },
  MuiSwitch: {
    styleOverrides: {
      root: {
        width: 44,
        height: 44,
        padding: "9px 0",
        overflow: "visible",
        "& .MuiSwitch-switchBase": {
          inset: 0,
          padding: 2,
          justifyContent: "flex-start",
          borderRadius: radius.pill,
          "&.Mui-checked": {transform: "none"},
          "&:hover, &.Mui-checked:hover": {backgroundColor: "transparent"},
          "&:focus-visible, &.Mui-focusVisible": {outline: 0},
          "&:focus-visible + .MuiSwitch-track, &.Mui-focusVisible + .MuiSwitch-track": {
            outline: focusRing,
            outlineOffset: 2,
          },
          "& .MuiSwitch-input": {inset: 0, width: "100%"},
          "&.Mui-checked .MuiSwitch-thumb": {marginInlineStart: 18},
          "&.Mui-checked + .MuiSwitch-track": {backgroundColor: colors.accent, opacity: 1},
          "&:hover:not(.Mui-checked, .Mui-disabled) + .MuiSwitch-track": {backgroundColor: colors.menuHover},
          "&.Mui-disabled + .MuiSwitch-track": {opacity: 1},
        },
        "& .MuiSwitch-thumb": {
          width: 22,
          height: 22,
          backgroundColor: colors.ink,
          boxShadow: "var(--sh-knob, 0 2px 4px rgba(0, 0, 0, 0.35))",
          transition: "margin-inline-start 0.18s ease",
        },
        "& .MuiSwitch-track": {
          backgroundColor: colors.surface3,
          borderRadius: radius.pill,
          opacity: 1,
          transition: "background-color 0.18s ease",
        },
        variants: [{
          props: {disabled: true},
          style: {opacity: 0.45, "& .MuiSwitch-switchBase.Mui-disabled": {opacity: 1}},
        }],
      },
    },
  },
} satisfies Components;
