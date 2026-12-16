import type {Components} from "@mui/material/styles";
import {colors, radius, shadow} from "../../theme/tokens.js";
import {focusRing} from "../design.js";

const raised = {
  backgroundColor: colors.surface2,
  color: colors.ink,
  boxShadow: shadow.button,
  "&:hover, &:active": {backgroundColor: colors.menuHover, boxShadow: shadow.button},
  "&.Mui-focusVisible": {boxShadow: shadow.button},
  "&.Mui-disabled": {
    backgroundColor: colors.surface2,
    color: colors.ink,
    boxShadow: shadow.button,
  },
};

export const buttons = {
  MuiButtonBase: {
    defaultProps: {disableRipple: true},
    styleOverrides: {
      root: {
        "&:focus-visible, &.Mui-focusVisible": {outline: focusRing, outlineOffset: 2},
        "&.Mui-disabled": {opacity: 0.45},
      },
    },
  },
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: radius.control,
        minHeight: 48,
        paddingInline: 18,
        "&.MuiButton-loadingPositionCenter.Mui-disabled": {color: "transparent"},
      },
      sizeSmall: {minHeight: 40},
      sizeLarge: {minHeight: 54},
      contained: raised,
      containedPrimary: {
        backgroundColor: colors.accent,
        color: colors.onAccent,
        boxShadow: shadow.buttonAccent,
        "&:hover, &:active": {backgroundColor: colors.accentPressed, boxShadow: shadow.buttonAccent},
        "&.Mui-focusVisible": {boxShadow: shadow.buttonAccent},
      },
      outlined: {
        ...raised,
        border: 0,
        "&.Mui-disabled": {...raised["&.Mui-disabled"], border: 0},
      },
      text: {
        backgroundColor: "transparent",
        color: colors.ink2,
        "&:hover, &:active": {backgroundColor: colors.menuHover},
        "&.Mui-disabled": {color: colors.ink2},
      },
      disableElevation: {
        boxShadow: "none",
        "&:hover, &:active, &.Mui-focusVisible, &.Mui-disabled": {boxShadow: "none"},
      },
    },
  },
  MuiIconButton: {
    styleOverrides: {
      root: {
        color: colors.ink2,
        "&:hover": {backgroundColor: colors.menuHover},
        "&.Mui-disabled": {color: colors.ink2},
      },
    },
  },
  MuiLink: {
    defaultProps: {underline: "hover"},
    styleOverrides: {
      root: {
        color: colors.accent,
        "&:focus-visible": {outline: focusRing, outlineOffset: 2},
      },
    },
  },
} satisfies Components;
