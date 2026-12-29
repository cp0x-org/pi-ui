# @cp0x/pi-ui

The shared design layer for cp0x interfaces. It includes dark theme tokens, the Cp0xGrotesk font, and React primitives for controls, inputs, surfaces, dialogs, and feedback.

## Install

The cp0x interfaces vendor a build of this package, so each of them builds from its own repository alone:

1. Build it: `pnpm install && pnpm build` (`vite build && tsc -p tsconfig.build.json`).
2. Copy `dist/`, `package.json`, `LICENSE` and `NOTICE` into the interface's `vendor/pi-ui/`, with a `SOURCE` note naming
   the commit.
3. Depend on it with `"@cp0x/pi-ui": "file:vendor/pi-ui"`, and copy `vendor/pi-ui` into the image before `pnpm install`.

## Use

Import the stylesheet once at your application's entry point. It loads the theme variables, base styles, and four locally bundled font weights.

```tsx
import "@cp0x/pi-ui/style.css";
import {Button, Card, Text} from "@cp0x/pi-ui";

export function Example() {
  return (
    <Card>
      <Text as="h2" variant="title">Preferences</Text>
      <Button title="Save changes" />
    </Card>
  );
}
```

On wide screens, the stylesheet applies CSS `zoom` to `html` so text, spacing, and cards grow together while the layout stays content-sized. Dialogs, menus, and wallet windows rendered through portals scale with the page. The scale is 100% below 1700 px, 115% from 1700 px, 130% from 1900 px, 145% from 2200 px, 160% from 2500 px, and 180% from 2900 px.

## AppShell

Wrap your page with `AppShell` for the shared cp0x header, main content, and footer. On phones, the navigation collapses into a menu and the controls passed to `actions` stay visible. The same component works in apps with and without Material UI.

The header pairs the official cp0x SVG logo, linked to `homeHref`, with the product name. The centered footer uses middle dots between links, between donation addresses, and between the link, donation, and social groups. Social icons have 12 px of space between them. The footer wraps between items on narrow screens and keeps each network label and full donation address together. Click an address to copy it and see `Copied` next to it for 1.5 seconds.

```tsx
import type {ReactNode} from "react";
import {AppShell, cp0xNav, Icon} from "@cp0x/pi-ui";
import "@cp0x/pi-ui/style.css";

export function Layout({children, walletControl, ethDonationAddress}: {
  children: ReactNode;
  walletControl: ReactNode;
  ethDonationAddress: string;
}) {
  return (
    <AppShell
      product="Sky"
      homeHref="/"
      nav={[
        {label: "Savings", href: "/", active: true},
        ...cp0xNav("en"),
      ]}
      actions={walletControl}
      footerLinks={[{label: "Open source", href: "https://github.com/cp0x-org"}]}
      donate={[{label: "ETH", address: ethDonationAddress}]}
      socials={[{label: "Telegram", href: "https://t.me/cp0xdotcom", icon: <Icon name="send" size={18} />}]}
    >
      {children}
    </AppShell>
  );
}
```

A `nav` entry is either a link or a group, `{label, items}`. A group renders as a button with a down chevron that opens a dropdown of its links; in the phone menu it expands in place. `cp0xNav(locale)` returns the four dropdowns every cp0x interface shares: Permissionless, Tools, Dashboards and Explore cp0x. They mirror the More menu of cp0x.com and are translated into English, Russian and Chinese; the locale defaults to English.

## The cp0x.com menu

`siteMenu` on `AppShell` draws the top menu of cp0x.com in the header instead of `nav`: Deals, For Projects, Reports, Permissionless Interfaces, Delegations, Staking and More, whose panel lists the cp0x services in four columns. On narrow screens a burger opens the same entries in a drawer. Markup, styles and behaviour are ported from the site, so every cp0x interface shows one menu.

```tsx
<AppShell product="Morpho" siteMenu={{locale: "zh-CN"}} actions={walletControl}>
  {children}
</AppShell>
```

`locale` picks English, Russian or Chinese. `mobileBelow` (default 960, as on the site) is the viewport width up to which the burger replaces the links; raise it when the interface's own header controls leave less room. The site's pages open in a new tab unless `newTab` is false. Icons are loaded from `https://cp0x.com/uploads/icons/`.

The menu also works outside the shell and outside React:

- `SiteMenu` is the component on its own, for a header that is a flex row and a positioned box.
- `@cp0x/pi-ui/site-menu` exports `siteMenu(locale, {origin})`, the entries as plain data with no React import. With `origin: ""` the links are relative, for cp0x.com itself.
- `@cp0x/pi-ui/site-menu.css` is the menu's stylesheet alone.

Update `src/site-menu/data.ts` when the site's menu changes.

## Preview

From the repository root, run `vite --config preview/vite.config.ts` to explore the components and their states.

## Berry and RainbowKit

In a Berry application, replace the theme wrapper from `src/themes` with a Material UI `ThemeProvider` using `createPiTheme()`. Keep the existing Berry components and the `CssBaseline` inside the provider. Pass `{direction: "rtl"}` to `createPiTheme` if your application is already configured for right-to-left layout.

```tsx
import type {ReactNode} from "react";
import CssBaseline from "@mui/material/CssBaseline";
import {ThemeProvider} from "@mui/material/styles";
import {createPiTheme} from "@cp0x/pi-ui/mui";
import "@cp0x/pi-ui/style.css";

const theme = createPiTheme();

export default function ThemeCustomization({children}: {children: ReactNode}) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      {children}
    </ThemeProvider>
  );
}
```

For wallet connection, set `theme={piRainbowTheme}` on your existing `RainbowKitProvider` inside the Wagmi and query providers. Load the RainbowKit stylesheet and the pi-ui stylesheet once at the application entry point.

```tsx
import {RainbowKitProvider} from "@rainbow-me/rainbowkit";
import {piRainbowTheme} from "@cp0x/pi-ui/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import "@cp0x/pi-ui/style.css";

<RainbowKitProvider theme={piRainbowTheme}>
  <App />
</RainbowKitProvider>
```

## Design source

The design and primitives come from cp0x Swap at commit `0a8d2bf8dbe2`. [cp0x Swap source](https://github.com/cp0x-org/pi-swap-interface/tree/0a8d2bf8dbe2)

The code is licensed under Apache-2.0. Cp0xGrotesk is licensed under the SIL Open Font License 1.1. See [LICENSE](LICENSE), [NOTICE](NOTICE), and [OFL.txt](src/fonts/OFL.txt).
