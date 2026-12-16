import {useEffect, useId, useRef, useState, type ReactNode} from "react";
import {IconButton} from "../ui/Button.js";
import {useBreakpoint} from "../ui/breakpoint.js";
import {cx} from "../ui/cx.js";
import {Cp0xLogo} from "./Cp0xLogo.js";
import s from "./AppShell.module.css";

type NavLink = {label: string; href: string; active?: boolean; newTab?: boolean};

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
  nav: NavLink[];
  actions?: ReactNode;
  footerLinks?: {label: string; href: string; newTab?: boolean}[];
  donate?: {label: string; address: string}[];
  socials?: {label: string; href: string; icon: ReactNode}[];
  labels?: ShellLabels;
  children: ReactNode;
}

function NavLinks({nav, labels, onSelect}: {nav: NavLink[]; labels: ShellLabels; onSelect?: () => void}) {
  return nav.map(({label, href, active, newTab}) => (
    <a key={`${href}:${label}`} className={s.navLink} href={href} {...(newTab ? NEW_TAB : {})} aria-label={newTab && labels.newTab ? labels.newTab(label) : undefined} aria-current={active ? "page" : undefined} onClick={onSelect}>
      {label}
    </a>
  ));
}

function MobileNavigation({nav, labels}: {nav: NavLink[]; labels: ShellLabels}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  // The sticky header keeps an open menu over the page, so it closes three ways: Escape (focus goes
  // back to the button), a press outside it, and keyboard focus moving outside it (focus stays where
  // it went). Presses and focus inside the menu or on its button leave it open; the button still
  // toggles the menu on click.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setOpen(false);
      trigger.current?.focus();
    }
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (!target || menu.current?.contains(target) || trigger.current?.contains(target)) return;
      setOpen(false);
    }
    function onFocusIn(event: FocusEvent) {
      const target = event.target as Node | null;
      if (!target || menu.current?.contains(target) || trigger.current?.contains(target)) return;
      setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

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
        <NavLinks nav={nav} labels={labels} onSelect={() => setOpen(false)} />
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

export function AppShell({product, homeHref = "/", nav, actions, footerLinks, donate, socials, labels = DEFAULT_LABELS, children}: AppShellProps) {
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
        {!compact && (
          <nav className={s.desktopNav} aria-label={labels.nav}>
            <NavLinks nav={nav} labels={labels} />
          </nav>
        )}
        <div className={s.actions}>
          {actions}
          {compact && <MobileNavigation nav={nav} labels={labels} />}
        </div>
      </header>
      <main className={s.main}>{children}</main>
      <ShellFooter footerLinks={footerLinks} donate={donate} socials={socials} labels={labels} />
    </div>
  );
}
