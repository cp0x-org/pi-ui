/**
 * The top menu of cp0x.com as a React component: the header links, the "More" entry with its
 * full-width panel, and on phones the burger with the drawer. Markup, class names and behaviour are
 * ported from cp0x-org/cp0x-com (vue/src/pages/front/layout.vue and components/MoreMenu.vue): hover
 * opens the panel, leaving closes it after 160 ms, a click toggles it, Escape closes it. The drawer is
 * portaled to the body, so the component carries the keyboard across: Tab on the open burger enters
 * the drawer, Tab past either end of the drawer comes back to the burger, Escape closes the drawer
 * and returns focus to the burger.
 *
 * Put it in a header that is a flex row and a positioned box (the panel hangs under that header):
 * the links come where the component stands, the burger moves to the end of the row.
 */
import {useEffect, useRef, useState, useSyncExternalStore} from "react";
import {createPortal} from "react-dom";
import {siteMenu, type SiteMenu as SiteMenuData, type SiteMenuLink, type SiteMenuOptions} from "./menu.js";
import {} from "./site-menu.css";

const NEW_TAB = {target: "_blank", rel: "noopener noreferrer"} as const;
const CLOSE_DELAY_MS = 160;

export interface SiteMenuProps extends SiteMenuOptions {
  /** Interface locale such as "zh-CN"; the menu is in English, Russian or Chinese. */
  locale?: string;
  /** The burger replaces the links up to this viewport width in px. Default 960, as on the site. */
  mobileBelow?: number;
  /**
   * Whether the site's own pages (Deals, Staking…) open in a new tab. Default true: an interface keeps
   * its state. The site itself passes false. Links that leave cp0x.com always open in a new tab.
   */
  newTab?: boolean;
  /** Id of the header link to mark as the current page. */
  current?: string;
}

function useDesktop(mobileBelow: number): boolean {
  const query = `(min-width: ${mobileBelow + 1}px)`;
  const available = () => typeof window !== "undefined" && typeof window.matchMedia === "function";
  return useSyncExternalStore(
    (onChange) => {
      if (!available()) return () => {};
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => (available() ? window.matchMedia(query).matches : true),
    () => true,
  );
}

function Chevron({open}: {open: boolean}) {
  return (
    <span className={`nav-dropdown-chevron${open ? " is-open" : ""}`} aria-hidden="true">
      <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function SocialIcon({id}: {id: "x" | "telegram" | "github"}) {
  if (id === "telegram") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path
          d="M9.633 14.8632L9.227 19.8558C9.767 19.8558 10.003 19.6218 10.288 19.3378L12.793 16.9498L17.729 20.5378C18.705 21.0858 19.397 20.7978 19.662 19.8838L22.944 5.0838L22.945 5.0818C23.255 3.9318 22.426 3.3458 21.475 3.7098L2.36599 11.0578C1.24299 11.6058 1.26699 12.3938 2.17499 12.7578L7.20799 14.2628L18.392 7.1318C18.973 6.7478 19.505 6.9598 19.068 7.3438L9.633 14.8632Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (id === "x") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path
          d="M18.244 2.25H21.552L14.325 10.51L22.827 21.75H16.17L10.956 14.933L4.99 21.75H1.68L9.41 12.915L1.254 2.25H8.08L12.793 8.481L18.244 2.25ZM17.083 19.77H18.916L7.084 4.126H5.117L17.083 19.77Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z"
        fill="currentColor"
      />
    </svg>
  );
}

/** One link of the panel: the icon tile (or the title's first letter), the title and the description. */
function PanelLink({item, onNavigate}: {item: SiteMenuLink; onNavigate: () => void}) {
  const [failed, setFailed] = useState(false);
  const showImage = item.icon !== undefined && !failed;
  return (
    <a href={item.href} {...NEW_TAB} className={`more-menu__link${item.description ? "" : " more-menu__link--solo"}`} onClick={onNavigate}>
      <span className={`more-menu__icon${showImage ? " more-menu__icon--image" : ""}`} aria-hidden="true">
        {showImage ? (
          <img src={item.icon} alt="" className="more-menu__icon-img" onError={() => setFailed(true)} />
        ) : (
          <span className="more-menu__icon-letter">{(item.label.replace(/^\./, "").trim()[0] || "?").toUpperCase()}</span>
        )}
      </span>
      <span className="more-menu__link-text">
        <span className="more-menu__link-title">{item.label}</span>
        {item.description && <span className="more-menu__link-desc">{item.description}</span>}
      </span>
    </a>
  );
}

function MorePanel({menu, open, mobile, onEnter, onLeave, onNavigate}: {
  menu: SiteMenuData;
  open: boolean;
  mobile?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
  onNavigate: () => void;
}) {
  const {explore} = menu;
  const [activeTab, setActiveTab] = useState(explore.sections[0]?.id);
  const activeItems = explore.sections.find((section) => section.id === activeTab)?.items ?? [];

  return (
    <div
      className={`cp0x-site-menu more-menu${open ? " is-open" : ""}${mobile ? " more-menu--mobile" : ""}`}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {!mobile && <div className="more-menu__bridge" aria-hidden="true" />}
      <div className="more-menu__inner">
        {!mobile && (
          <div className="more-menu__header">
            <h2 className="more-menu__title">{explore.title}</h2>
            <p className="more-menu__subtitle">{explore.subtitle}</p>
          </div>
        )}

        {mobile ? (
          <>
            <div className="more-menu__tabs" role="tablist" aria-label={explore.title}>
              {explore.sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  role="tab"
                  className={`more-menu__tab${activeTab === section.id ? " is-active" : ""}`}
                  aria-selected={activeTab === section.id}
                  id={`more-tab-${section.id}`}
                  aria-controls={`more-panel-${section.id}`}
                  onClick={() => setActiveTab(section.id)}
                >
                  {section.title}
                </button>
              ))}
            </div>
            <div className="more-menu__tab-panel" role="tabpanel" id={`more-panel-${activeTab}`} aria-labelledby={`more-tab-${activeTab}`}>
              {activeItems.map((item) => (
                <PanelLink key={item.id} item={item} onNavigate={onNavigate} />
              ))}
            </div>
          </>
        ) : (
          <div className="more-menu__columns">
            {explore.sections.map((section) => (
              <div key={section.id} className="more-menu__column">
                <h3 className="more-menu__column-title">{section.title}</h3>
                {section.items.map((item) => (
                  <PanelLink key={item.id} item={item} onNavigate={onNavigate} />
                ))}
              </div>
            ))}
          </div>
        )}

        <div className="more-menu__footer">
          {!mobile && <span className="more-menu__community">{explore.community}</span>}
          {explore.social.map((social) => (
            <a key={social.id} href={social.href} {...NEW_TAB} className="more-menu__social" title={social.label} aria-label={social.label}>
              <SocialIcon id={social.id} />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SiteMenu({locale, origin, iconBase, mobileBelow = 960, newTab = true, current}: SiteMenuProps) {
  const menu = siteMenu(locale, {origin, iconBase});
  const desktop = useDesktop(mobileBelow);
  const [open, setOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [drawerTop, setDrawerTop] = useState(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const burger = useRef<HTMLDivElement>(null);
  const drawerBox = useRef<HTMLDivElement>(null);
  const drawerStops = () => Array.from(drawerBox.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);

  const openMore = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const scheduleClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  };
  const toggleMore = () => {
    clearTimeout(closeTimer.current);
    setOpen((wasOpen) => !wasOpen);
  };
  const closeMenus = () => {
    clearTimeout(closeTimer.current);
    setOpen(false);
    setDrawer(false);
  };
  const toggleDrawer = () => {
    // The drawer fills the screen under the header the burger sits in.
    const bar = burger.current?.closest("header") ?? burger.current?.parentElement;
    setDrawerTop(Math.max(0, bar?.getBoundingClientRect().bottom ?? 0));
    setDrawer((wasOpen) => !wasOpen);
  };

  // Escape closes whichever menu is open; after the drawer, focus goes back to the burger that opened it.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      clearTimeout(closeTimer.current);
      setOpen(false);
      if (!drawer) return;
      setDrawer(false);
      burger.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawer]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  // Each layout has its own menu: crossing the breakpoint closes the one left behind.
  useEffect(() => {
    if (desktop) setDrawer(false);
    else setOpen(false);
  }, [desktop]);

  // The page under the open drawer does not scroll.
  useEffect(() => {
    if (!drawer) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [drawer]);

  const linkProps = (link: SiteMenuLink) => ({
    href: link.href,
    ...(link.external || newTab ? NEW_TAB : {}),
    "aria-current": link.id === current ? ("page" as const) : undefined,
  });

  if (desktop) {
    return (
      <>
        <nav className="cp0x-site-menu desktop-menu">
          {menu.links.map((link) => (
            <a key={link.id} className={`navigation-link nav-link${link.id === current ? " active" : ""}`} {...linkProps(link)}>
              <span className="nav-item-inner">{link.label}</span>
            </a>
          ))}
          <div className="nav-dropdown-wrapper nav-more-trigger" onMouseEnter={openMore} onMouseLeave={scheduleClose}>
            <button
              type="button"
              className={`navigation-link nav-link nav-link-dropdown${open ? " active" : ""}`}
              aria-expanded={open}
              aria-haspopup="menu"
              onClick={toggleMore}
            >
              <span className="nav-item-inner nav-dropdown-trigger">
                {menu.more}
                <Chevron open={open} />
              </span>
            </button>
          </div>
        </nav>
        <MorePanel menu={menu} open={open} onEnter={openMore} onLeave={scheduleClose} onNavigate={closeMenus} />
      </>
    );
  }

  return (
    <>
      <div className="cp0x-site-menu mobile-menu">
        <div
          ref={burger}
          className={`burger-menu${drawer ? " is-active" : ""}`}
          role="button"
          tabIndex={0}
          aria-label={menu.more}
          aria-expanded={drawer}
          onClick={toggleDrawer}
          onKeyDown={(event) => {
            if (event.key === "Tab" && !event.shiftKey && drawer) {
              // The drawer is not next to the burger in the document: hand the focus over.
              const first = drawerStops()[0];
              if (!first) return;
              event.preventDefault();
              first.focus();
              return;
            }
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            toggleDrawer();
          }}
        >
          <span />
          <span />
          <span />
        </div>
      </div>
      {drawer &&
        createPortal(
          <div
            ref={drawerBox}
            className="cp0x-site-menu mobile-nav is-active"
            style={{top: drawerTop}}
            onKeyDown={(event) => {
              if (event.key !== "Tab") return;
              const stops = drawerStops();
              const edge = event.shiftKey ? stops[0] : stops[stops.length - 1];
              if (document.activeElement !== edge) return;
              event.preventDefault();
              burger.current?.focus();
            }}
          >
            <div className="mobile-nav__content">
              <div className="mobile-nav__items">
                {menu.links.map((link) => (
                  <a
                    key={link.id}
                    className={`navigation-link mobile-nav__item${link.id === current ? " active" : ""}`}
                    {...linkProps(link)}
                    onClick={closeMenus}
                  >
                    <span className="nav-item-inner">{link.label}</span>
                  </a>
                ))}
                <MorePanel menu={menu} open mobile onNavigate={closeMenus} />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
