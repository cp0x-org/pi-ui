import type {Components} from "@mui/material/styles";
import {colors, radius} from "../../theme/tokens.js";
import {focusRing} from "../design.js";

export const fieldSurface = {
  backgroundColor: colors.surface1,
  color: colors.ink,
  border: 0,
  borderRadius: `${radius.control}px`,
};

const field = {
  ...fieldSurface,
  "&.Mui-focused": {outline: focusRing, outlineOffset: 1},
  "&.Mui-disabled": {opacity: 0.45, backgroundColor: colors.surface1},
  "&:hover": {backgroundColor: colors.surface1},
};

const withoutUnderline = {
  ...field,
  "&.Mui-error": {boxShadow: `inset 0 0 0 1px ${colors.red}`},
};

const select = {
  select: {"&:focus, &:focus-visible": {backgroundColor: "transparent", outline: "none"}},
  icon: {color: colors.muted},
};

export const fields = {
  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        ...field,
        "& .MuiOutlinedInput-notchedOutline, &:hover .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderWidth: 0,
        },
        "&.Mui-error .MuiOutlinedInput-notchedOutline": {border: `1px solid ${colors.red}`},
      },
      notchedOutline: {border: 0},
    },
  },
  MuiInput: {
    defaultProps: {disableUnderline: true},
    styleOverrides: {
      root: withoutUnderline,
      input: {paddingInline: 14},
    },
  },
  MuiFilledInput: {
    defaultProps: {disableUnderline: true},
    styleOverrides: {root: withoutUnderline},
  },
  MuiInputBase: {
    styleOverrides: {
      input: {
        caretColor: colors.accent,
        "&::placeholder": {color: colors.faint, opacity: 1},
        "&.Mui-disabled": {WebkitTextFillColor: colors.ink},
        "&:focus-visible": {outline: "none"},
      },
    },
  },
  MuiInputLabel: {
    styleOverrides: {
      root: {
        "&.Mui-focused": {color: colors.muted},
        "&.Mui-error": {color: colors.red},
      },
      outlined: {
        // Keep the floating label legible where it crosses the focus ring.
        "&.MuiInputLabel-shrink.Mui-focused": {
          backgroundColor: colors.surface1,
          marginInlineStart: -3,
          paddingInline: 4,
        },
      },
    },
  },
  MuiSelect: {styleOverrides: select},
  MuiNativeSelect: {styleOverrides: select},
} satisfies Components;
