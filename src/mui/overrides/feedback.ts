import type {Components} from "@mui/material/styles";
import {colors, radius, shadow} from "../../theme/tokens.js";
import {amberBg, redBg, textStyle} from "../design.js";

const info = {color: colors.accent, backgroundColor: colors.accentBg};
const success = {color: colors.green, backgroundColor: colors.greenBg};
const warning = {color: colors.amber, backgroundColor: amberBg};
const error = {color: colors.red, backgroundColor: redBg};
const muted = {color: colors.muted, backgroundColor: colors.surface3};

export const feedback = {
  MuiChip: {
    styleOverrides: {
      root: {
        ...textStyle("tag"),
        ...muted,
        height: "auto",
        border: 0,
        borderRadius: radius.tag,
        "&.MuiChip-colorPrimary, &.MuiChip-colorInfo": info,
        "&.MuiChip-colorSuccess": success,
        "&.MuiChip-colorWarning": warning,
        "&.MuiChip-colorError": error,
        "&.MuiChip-clickable:hover, &.MuiChip-deletable:hover": {backgroundColor: colors.menuHover},
        // Default (muted) chips need brighter text on the hover fill; coloured chips keep theirs.
        "&.MuiChip-colorDefault.MuiChip-clickable:hover, &.MuiChip-colorDefault.MuiChip-deletable:hover": {color: colors.ink2},
        "&.Mui-focusVisible, &:active": {boxShadow: "none"},
        "& .MuiChip-icon, & .MuiChip-deleteIcon": {color: "inherit"},
        "&.Mui-disabled": {opacity: 0.45},
      },
      label: {padding: "2px 6px"},
    },
  },
  MuiAlert: {
    styleOverrides: {
      root: {
        border: 0,
        borderRadius: radius.control,
        boxShadow: "none",
        "&.MuiAlert-colorInfo": info,
        "&.MuiAlert-colorSuccess": success,
        "&.MuiAlert-colorWarning": warning,
        "&.MuiAlert-colorError": error,
        "& .MuiAlert-icon": {color: "inherit", opacity: 1},
      },
      action: {"& .MuiIconButton-root": {color: "inherit"}},
    },
  },
  MuiSnackbarContent: {
    styleOverrides: {
      root: {
        ...info,
        borderRadius: radius.control,
        boxShadow: shadow.menu,
      },
    },
  },
} satisfies Components;
