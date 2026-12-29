import {useEffect, useId, useRef, useState, type ReactNode, type RefObject} from "react";
import {IconButton} from "../ui/Button.js";
import {Icon} from "../ui/Icon.js";
import {useBreakpoint} from "../ui/breakpoint.js";
import {cx} from "../ui/cx.js";
import {SiteMenu, type SiteMenuProps} from "../site-menu/SiteMenu.js";
import {Cp0xLogo} from "./Cp0xLogo.js";
import s from "./AppShell.module.css";

export type NavLink = {
  label: string;
  href: string;
  active?: boolean;
  newTab?: boolean;
  /** Image URL shown before the label in a dropdown; the label's first letter stands in if it fails to load. */
  icon?: string;
  /** Second line under the label in a dropdown. */
  description?: string;
};
/** A header entry that opens a dropdown of links; it shows a down chevron next to its label. */
export type NavGroup = {label: string; items: NavLink[]};
export type NavItem = NavLink | NavGroup;

function isGroup(item: NavItem): item is NavGroup {
  return "items" in item;
}

const NEW_TAB = {target: "_blank", rel: "noopener noreferrer"} as const;

/** Translated strings of the shell's own controls; the interface passes its own language. */
export interface ShellLabels {
  menu: string;
  closeMenu: string;
  nav: string;
  copied: string;
  copyFailed: string;
  copyAddress: (label: string) => string;
  /** Accessible name of a link that opens a new tab, e.g. "Referrals (opens in a new tab)". */
  newTab?: (label: string) => string;
}

/** English defaults, so interfaces that do not pass labels keep their current look. */
const DEFAULT_LABELS: ShellLabels = {
  menu: "Menu",
  closeMenu: "Close menu",
  nav: "Primary",
  copied: "Copied",
  copyFailed: "Copy failed: select the address and copy it",
  copyAddress: (label) => `Copy ${label} address`,
};

export interface AppShellProps {
  product: string;
  homeHref?: string;
  /** The interface's own header entries. Not drawn when `siteMenu` is set. */
  nav?: NavItem[];
  /**
   * Draws the top menu of cp0x.com in the header instead of `nav`: its links, the "More" panel and the
   * phone drawer, the same in every cp0x interface. Pass the interface locale.
   */
  siteMenu?: SiteMenuProps;
  actions?: ReactNode;
  footerLinks?: {label: string; href: string; newTab?: boolean}[];
  donate?: {label: string; address: string}[];
  socials?: {label: string; href: string; icon: ReactNode}[];
  labels?: ShellLabels;
  children: ReactNode;
}

/** The 36 px tile before a dropdown link: its image, or the label's first letter when there is none or it fails. */
function NavIcon({icon, label}: {icon?: string; label: string}) {
  const [failed, setFailed] = useState(false);
  const showImage = icon !== undefined && !failed;
  return (
    <span className={cx(s.itemIcon, showImage && s.itemIconImage)} aria-hidden="true">
      {showImage ? (
        <img src={icon} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
      ) : (
        (label.replace(/^\./, "").trim()[0] ?? "?").toUpperCase()
      )}
    </span>
  );
}

function NavLinks({nav, labels, onSelect}: {nav: NavLink[]; labels: ShellLabels; onSelect?: () => void}) {
  return nav.map(({label, href, active, newTab, icon, description}) => {
    const rich = icon !== undefined || description !== undefined;
    return (
      <a key={`${href}:${label}`} className={cx(s.navLink, rich && s.richLink)} href={href} {...(newTab ? NEW_TAB : {})} aria-label={newTab && labels.newTab ? labels.newTab(label) : undefined} aria-current={active ? "page" : undefined} onClick={onSelect}>
        {rich ? (
          <>
            <NavIcon icon={icon} label={label} />
            <span className={s.itemText}>
              <span className={s.itemTitle}>{label}</span>
              {description && <span className={s.itemDescription}>{description}</span>}
            </span>
          </>
        ) : (
          label
        )}
      </a>
    );
  });
}

/**
 * An open menu closes three ways: Escape (focus goes back to its button), a press outside it, and
 * keyboard focus moving outside it (focus stays where it went). Presses and focus inside the menu or
 * on its button leave it open; the button still toggles the menu on click.
 */
function useDismiss(open: boolean, close: () => void, trigger: RefObject<HTMLElement | null>, menu: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null) =>
      target instanceof Node && (menu.current?.contains(target) || trigger.current?.contains(target));
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      close();
      trigger.current?.focus();
    }
    function onPointerDown(event: PointerEvent) {
      if (event.target && !inside(event.target)) close();
    }
    function onFocusIn(event: FocusEvent) {
      if (event.target && !inside(event.target)) close();
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("pointerdown", onPointerDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

/** How long the pointer may be off a dropdown before it closes: enough to cross the gap to the panel. */
const HOVER_CLOSE_MS = 150;

/**
 * Desktop dropdown: a button with a down chevron and a panel of links under it. A mouse opens it by
 * hovering and closes it by leaving; the keyboard and touch toggle it with the button.
 */
function NavDropdown({group, labels}: {group: NavGroup; labels: ShellLabels}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** The pointer type of the press that led to the latest click; a mouse click must not close what its hover opened. */
  const pressedWith = useRef<string | null>(null);
  useDismiss(open, () => setOpen(false), trigger, menu);

  function cancelClose() {
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }
  useEffect(() => cancelClose, []);

  return (
    <div
      className={s.group}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        cancelClose();
        setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        cancelClose();
        closeTimer.current = setTimeout(() => setOpen(false), HOVER_CLOSE_MS);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={cx(s.navLink, s.groupTrigger)}
        aria-expanded={open}
        aria-controls={menuId}
        onPointerDown={(event) => {
          pressedWith.current = event.pointerType;
        }}
        onClick={() => {
          const byMouse = pressedWith.current === "mouse";
          pressedWith.current = null;
          cancelClose();
          setOpen((wasOpen) => byMouse || !wasOpen);
        }}
      >
        {group.label}
        <Icon name="chevronDown" size={14} className={s.chevron} />
      </button>
      <div ref={menu} id={menuId} className={cx(s.menu, s.groupMenu)} hidden={!open}>
        <NavLinks nav={group.items} labels={labels} onSelect={() => setOpen(false)} />
      </div>
    </div>
  );
}

/** Phone menu section: the group's label expands its links in place, one section at a time. */
function MobileNavGroup({group, labels, open, onToggle, onSelect}: {group: NavGroup; labels: ShellLabels; open: boolean; onToggle: () => void; onSelect: () => void}) {
  const listId = useId();
  return (
    <>
      <button type="button" className={cx(s.navLink, s.groupTrigger)} aria-expanded={open} aria-controls={listId} onClick={onToggle}>
        {group.label}
        <Icon name="chevronDown" size={14} className={s.chevron} />
      </button>
      <div id={listId} className={s.groupItems} hidden={!open}>
        <NavLinks nav={group.items} labels={labels} onSelect={onSelect} />
      </div>
    </>
  );
}

function MobileNavigation({nav, labels}: {nav: NavItem[]; labels: ShellLabels}) {
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const menuId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  // The sticky header keeps an open menu over the page, so it has to be dismissable from anywhere.
  useDismiss(open, () => setOpen(false), trigger, menu);

  return (
    <div className={s.mobileNav}>
      <IconButton
        icon="menu"
        size={40}
        aria-label={open ? labels.closeMenu : labels.menu}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={(event) => {
          trigger.current = event.currentTarget;
          setOpen((wasOpen) => !wasOpen);
        }}
      />
      <nav ref={menu} id={menuId} className={s.menu} aria-label={labels.nav} hidden={!open}>
        {nav.map((item) =>
          isGroup(item) ? (
            <MobileNavGroup
              key={`group:${item.label}`}
              group={item}
              labels={labels}
              open={openGroup === item.label}
              onToggle={() => setOpenGroup((current) => (current === item.label ? null : item.label))}
              onSelect={() => setOpen(false)}
            />
          ) : (
            <NavLinks key={`${item.href}:${item.label}`} nav={[item]} labels={labels} onSelect={() => setOpen(false)} />
          ),
        )}
      </nav>
    </div>
  );
}

type CopyFeedback = "copied" | "failed";

const COPIED_MS = 1500;
/** The failure message stays long enough to read and to select the address by hand. */
const COPY_FAILED_MS = 4000;

function DonationAddress({label, address, labels}: {label: string; address: string; labels: ShellLabels}) {
  const [feedback, setFeedback] = useState<{status: CopyFeedback; until: number} | null>(null);
  const addressButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (feedback === null) return;
    const timer = setTimeout(() => setFeedback(null), feedback.until - Date.now());
    return () => clearTimeout(timer);
  }, [feedback]);

  /** Leaves the address selected: after a failed copy the old clipboard content cannot be trusted. */
  function selectAddress() {
    const node = addressButton.current;
    const selection = window.getSelection();
    if (!node || !selection) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  async function copyAddress() {
    if (!navigator.clipboard?.writeText) {
      setFeedback({status: "failed", until: Date.now() + COPY_FAILED_MS});
      selectAddress();
      return;
    }
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      setFeedback({status: "failed", until: Date.now() + COPY_FAILED_MS});
      selectAddress();
      return;
    }
    setFeedback({status: "copied", until: Date.now() + COPIED_MS});
  }

  const status = feedback === null ? "" : feedback.status === "copied" ? labels.copied : labels.copyFailed;

  return (
    <span className={s.donation}>
      {label}{" "}
      <button ref={addressButton} type="button" className={s.address} title={labels.copyAddress(label)} onClick={copyAddress}>
        {address}
      </button>
      <span className={cx(s.copied, feedback?.status === "failed" && s.copyFailed)} role="status">{status}</span>
    </span>
  );
}

function ShellFooter({
  footerLinks = [],
  donate = [],
  socials = [],
  labels,
}: Pick<AppShellProps, "footerLinks" | "donate" | "socials"> & {labels: ShellLabels}) {
  const separator = <span className={s.separator} aria-hidden="true">{" · "}</span>;

  return (
    <footer className={s.footer}>
      <div className={s.footerRow}>
        {footerLinks.map(({label, href, newTab}, index) => (
          <span key={`link:${href}:${label}`} className={s.footerItem}>
            <a href={href} {...(newTab ? NEW_TAB : {})} aria-label={newTab && labels.newTab ? labels.newTab(label) : undefined}>{label}</a>
            {(index < footerLinks.length - 1 || donate.length > 0 || socials.length > 0) && separator}
          </span>
        ))}
        {donate.map(({label, address}, index) => (
          <span key={`donate:${label}:${address}`} className={s.footerItem}>
            <DonationAddress label={label} address={address} labels={labels} />
            {(index < donate.length - 1 || socials.length > 0) && separator}
          </span>
        ))}
        {socials.length > 0 && (
          <span className={s.socials}>
            {socials.map(({label, href, icon}) => (
              <a key={`${href}:${label}`} href={href} aria-label={labels.newTab ? labels.newTab(label) : label} {...NEW_TAB}>{icon}</a>
            ))}
          </span>
        )}
      </div>
    </footer>
  );
}

export function AppShell({product, homeHref = "/", nav = [], siteMenu, actions, footerLinks, donate, socials, labels = DEFAULT_LABELS, children}: AppShellProps) {
  const compact = useBreakpoint() !== "desktop";
  const root = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);

  // The phone menu hangs under the header, which wraps to two rows on narrow screens: its real height bounds the menu.
  useEffect(() => {
    const rootNode = root.current;
    const headerNode = header.current;
    if (!rootNode || !headerNode || typeof ResizeObserver === "undefined") return;
    const update = () => rootNode.style.setProperty("--pi-shell-header-h", headerNode.offsetHeight + "px");
    const observer = new ResizeObserver(update);
    observer.observe(headerNode);
    update();
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className={s.shell}>
      <header ref={header} className={s.header}>
        <div className={s.brand}>
          <a className={s.wordmark} href={homeHref}><Cp0xLogo /></a>
          <span className={s.product}>{product}</span>
        </div>
        {siteMenu && <SiteMenu {...siteMenu} />}
        {!siteMenu && !compact && (
          <nav className={s.desktopNav} aria-label={labels.nav}>
            {nav.map((item) =>
              isGroup(item) ? (
                <NavDropdown key={`group:${item.label}`} group={item} labels={labels} />
              ) : (
                <NavLinks key={`${item.href}:${item.label}`} nav={[item]} labels={labels} />
              ),
            )}
          </nav>
        )}
        <div className={s.actions}>
          {actions}
          {!siteMenu && compact && <MobileNavigation nav={nav} labels={labels} />}
        </div>
      </header>
      <main className={s.main}>{children}</main>
      <ShellFooter footerLinks={footerLinks} donate={donate} socials={socials} labels={labels} />
    </div>
  );
}
