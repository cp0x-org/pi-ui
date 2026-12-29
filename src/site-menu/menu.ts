/**
 * The top menu of cp0x.com, resolved for one language: labels as strings and every entry as a full link.
 * No React here: the Vue site reads the same function through `@cp0x/pi-ui/site-menu`.
 */
import {
  EXPLORE_COMMUNITY,
  EXPLORE_SECTIONS,
  EXPLORE_SOCIAL,
  EXPLORE_SUBTITLE,
  EXPLORE_TITLE,
  MORE_LABEL,
  SITE_LINKS,
  type SiteMenuEntry,
  type SiteMenuLanguage,
  type SiteMenuText,
} from "./data.js";

export type {SiteMenuEntry, SiteMenuLanguage, SiteMenuSection, SiteMenuText} from "./data.js";

export interface SiteMenuOptions {
  /** Where the site's own pages live. Default "https://cp0x.com"; the site itself passes "" for relative links. */
  origin?: string;
  /** Folder of the menu icons, with the trailing slash. Default: `<origin>/uploads/icons/`. */
  iconBase?: string;
}

export interface SiteMenuLink {
  id: string;
  label: string;
  href: string;
  /** True for a link that leaves cp0x.com (another cp0x service, Telegram); false for a page of the site. */
  external: boolean;
  description?: string;
  /** Full URL of the icon. */
  icon?: string;
}

export interface SiteMenu {
  language: SiteMenuLanguage;
  /** The header links before "More". */
  links: SiteMenuLink[];
  /** Label of the entry that opens the panel. */
  more: string;
  explore: {
    title: string;
    subtitle: string;
    community: string;
    sections: {id: string; title: string; items: SiteMenuLink[]}[];
    social: {id: "x" | "telegram" | "github"; label: string; href: string}[];
  };
}

/** Picks the menu language from a locale such as "zh-CN"; anything unknown reads as English. */
export function siteMenuLanguage(locale: string | undefined): SiteMenuLanguage {
  const language = locale?.toLowerCase().split(/[-_]/)[0];
  return language === "ru" || language === "zh" ? language : "en";
}

export function siteMenu(locale?: string, options: SiteMenuOptions = {}): SiteMenu {
  const language = siteMenuLanguage(locale);
  const origin = (options.origin ?? "https://cp0x.com").replace(/\/$/, "");
  const iconBase = options.iconBase ?? `${origin}/uploads/icons/`;
  // The site serves Russian and Chinese under /ru and /zh, English at the root.
  const prefix = language === "en" ? "" : `/${language}`;
  const text = (value: SiteMenuText) => (typeof value === "string" ? value : value[language] || value.en);
  const sitePage = (path: string) => {
    const [pathname, hash] = path.split("#");
    const page = `${prefix}${pathname === "/" ? "" : pathname}` || "/";
    return `${origin}${page}${hash ? `#${hash}` : ""}`;
  };
  const link = (entry: SiteMenuEntry): SiteMenuLink => ({
    id: entry.id,
    label: text(entry.title),
    href: entry.href ?? sitePage(entry.path ?? "/"),
    external: entry.href !== undefined,
    ...(entry.description === undefined ? {} : {description: text(entry.description)}),
    ...(entry.icon === undefined ? {} : {icon: iconBase + entry.icon}),
  });

  return {
    language,
    links: SITE_LINKS.map(link),
    more: text(MORE_LABEL),
    explore: {
      title: text(EXPLORE_TITLE),
      subtitle: text(EXPLORE_SUBTITLE),
      community: text(EXPLORE_COMMUNITY),
      sections: EXPLORE_SECTIONS.map((section) => ({id: section.id, title: text(section.title), items: section.items.map(link)})),
      social: EXPLORE_SOCIAL,
    },
  };
}
