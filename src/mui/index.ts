import {createTheme, type Theme} from "@mui/material/styles";
import {colors, radius, shadow} from "../theme/tokens.js";
import "./berry.js";
import {amberBg, fontFamily, orangeBg, redBg, textStyle} from "./design.js";
import {buttons} from "./overrides/buttons.js";
import {feedback} from "./overrides/feedback.js";
import {fields, fieldSurface} from "./overrides/fields.js";
import {menus} from "./overrides/menus.js";
import {selection} from "./overrides/selection.js";
import {surfaces} from "./overrides/surfaces.js";

export function createPiTheme(opts?: {direction?: "ltr" | "rtl"}): Theme {
  const amber = {light: amberBg, main: colors.amber, dark: colors.amber, contrastText: colors.onAccent};
  const avatar = {borderRadius: `${radius.chip}px`};
  const menuCaption = {...textStyle("caps"), color: colors.muted};

  return createTheme({
    direction: opts?.direction ?? "ltr",
    palette: {
      mode: "dark",
      primary: {
        light: colors.accentBg,
        main: colors.accent,
        dark: colors.accentPressed,
        contrastText: colors.onAccent,
        100: colors.accentBg,
        200: colors.accentBorder,
        400: colors.accent,
        800: colors.accentPressed,
      },
      secondary: {
        light: colors.surface3,
        main: colors.ink2,
        dark: colors.muted,
        contrastText: colors.bg,
      },
      orange: {light: orangeBg, main: colors.orange, dark: colors.orange, contrastText: colors.onAccent},
      warning: amber,
      success: {light: colors.greenBg, main: colors.green, dark: colors.green, contrastText: colors.onAccent},
      error: {light: redBg, main: colors.red, dark: colors.red, contrastText: colors.onAccent},
      info: {light: colors.accentBg, main: colors.accent, dark: colors.accentPressed, contrastText: colors.onAccent},
      dark: {
        light: colors.surface3,
        main: colors.surface1,
        dark: colors.bgOuter,
        800: colors.bg,
        900: colors.bgOuter,
      },
      grey: {
        50: colors.ink,
        100: colors.ink2,
        200: colors.muted,
        300: colors.dim,
        400: colors.faint,
        500: colors.faint,
        600: colors.menuHover,
        700: colors.surface3,
        800: colors.surface1,
        900: colors.bg,
      },
      common: {black: colors.bgOuter},
      background: {default: colors.bg, paper: colors.surface1},
      text: {
        primary: colors.ink,
        secondary: colors.muted,
        disabled: colors.dim,
        dark: colors.ink,
        hint: colors.dim,
        heading: colors.ink,
      },
      divider: colors.divider,
      action: {
        active: colors.ink2,
        hover: colors.menuHover,
        selected: colors.accentBg,
        disabled: colors.dim,
        disabledBackground: colors.surface3,
        disabledOpacity: 0.45,
        focus: colors.accentBg,
      },
    },
    typography: {
      fontFamily,
      fontWeightLight: 400,
      fontWeightRegular: 400,
      fontWeightMedium: 500,
      fontWeightBold: 700,
      h1: textStyle("hero"),
      h2: textStyle("amount"),
      h3: textStyle("title"),
      h4: textStyle("title"),
      h5: textStyle("title"),
      h6: textStyle("title"),
      subtitle1: textStyle("listTitle"),
      subtitle2: textStyle("bodyStrong"),
      body1: textStyle("body"),
      body2: textStyle("small"),
      button: textStyle("listTitle"),
      caption: textStyle("meta"),
      overline: textStyle("caps"),
      customInput: {...textStyle("bodyStrong"), ...fieldSurface, padding: "13px 14px"},
      menuCaption,
      subMenuCaption: {...menuCaption},
      commonAvatar: {...avatar, cursor: "pointer"},
      smallAvatar: {...avatar, width: "22px", height: "22px", fontSize: "1rem"},
      mediumAvatar: {...avatar, width: "34px", height: "34px", fontSize: "1.2rem"},
      largeAvatar: {...avatar, width: "44px", height: "44px", fontSize: "1.5rem"},
    },
    shape: {borderRadius: radius.control},
    customShadows: {
      z1: shadow.card,
      z8: shadow.menu,
      z12: shadow.menu,
      z16: shadow.sheet,
      z20: shadow.sheet,
      z24: shadow.sheet,
      primary: shadow.card,
      secondary: shadow.card,
      orange: shadow.card,
      success: shadow.card,
      warning: shadow.card,
      error: shadow.card,
    },
    components: {...buttons, ...feedback, ...fields, ...menus, ...selection, ...surfaces},
  });
}
