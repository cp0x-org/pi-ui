import type {Components} from "@mui/material/styles";
import {colors, radius, shadow} from "../../theme/tokens.js";
import {fontFamily, textStyle} from "../design.js";

const card = {
  backgroundColor: colors.surface1,
  backgroundImage: "none",
  border: 0,
  borderRadius: radius.card,
  boxShadow: shadow.card,
};

export const surfaces = {
  MuiCssBaseline: {
    styleOverrides: {
      body: {backgroundColor: colors.bg, fontFamily},
    },
  },
  MuiPaper: {styleOverrides: {root: card}},
  MuiCard: {styleOverrides: {root: card}},
  MuiDialog: {
    styleOverrides: {
      paper: {...card, backgroundColor: colors.bg, boxShadow: shadow.sheet},
    },
  },
  MuiBackdrop: {
    styleOverrides: {
      root: {"&:not(.MuiBackdrop-invisible)": {backgroundColor: colors.backdrop}},
    },
  },
  MuiTableCell: {
    styleOverrides: {
      root: {borderBottom: `1px solid ${colors.divider}`},
      head: {...textStyle("caps"), color: colors.muted},
      stickyHeader: {backgroundColor: colors.surface1},
    },
  },
  MuiTableRow: {
    styleOverrides: {
      root: {
        // --surface3-alt keeps --muted text at AA (4.53:1); --menu-hover gave 4.17:1.
        "&:not(.MuiTableRow-head, .MuiTableRow-footer):hover": {backgroundColor: colors.surface3Alt},
        // Rows with the hover prop: replaces MUI's default hover colour.
        "&.MuiTableRow-hover:hover": {backgroundColor: colors.surface3Alt},
        "&.Mui-selected, &.Mui-selected:hover": {backgroundColor: colors.accentBg},
        "&:last-child > .MuiTableCell-body, &:last-child > .MuiTableCell-footer": {borderBottomColor: "transparent"},
      },
    },
  },
} satisfies Components;
