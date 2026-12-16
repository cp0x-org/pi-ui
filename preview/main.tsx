import {useRef, useState, type ReactNode} from "react";
import {createRoot} from "react-dom/client";
import {
  AmountInput,
  AmountText,
  AppShell,
  Badge,
  Button,
  Card,
  Chip,
  CopyButton,
  Divider,
  Facts,
  Field,
  Glass,
  Icon,
  ICON_NAMES,
  IconButton,
  LinkButton,
  ReviewSkeleton,
  Sheet,
  SheetHeader,
  Skeleton,
  Spinner,
  Switch,
  Tag,
  Text,
  Tiles,
  Toaster,
  Tooltip,
  TxReviewCard,
  colors,
  dismissToast,
  showToast,
  type as scale,
  useBreakpoint,
  type BadgeKind,
  type ReviewRow,
  type TextVariant,
  type ToastTone,
  type Tone,
} from "../src/index";
import {MuiPreview} from "./MuiPreview";
import s from "./Preview.module.css";

const ADDRESS = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";
const BALANCE = "1204.5";

const REVIEW: readonly ReviewRow[] = [
  {k: "Amount", v: "250.00", sub: "Transfer to savings"},
  {k: "Fee", v: "0.41", note: "Estimated", tip: "The fee may change before confirmation."},
  {k: "Speed", v: "Standard", icon: <Icon name="activity" size={18} />, badge: <Badge kind="best" />},
  {k: "Recipient", v: "0x71C7…976F", color: "var(--amber)"},
];

const SHEET_OPTIONS = [
  {name: "dialog", title: "Dialog / tall sheet"},
  {name: "drawer", title: "Right drawer / half sheet"},
  {name: "flush", title: "Flush / full sheet"},
  {name: "locked", title: "Locked sheet"},
] as const;

const TOASTS: readonly {tone: ToastTone; label: string; message: string}[] = [
  {tone: "accent", label: "Info", message: "Update available"},
  {tone: "green", label: "Success", message: "Changes saved"},
  {tone: "amber", label: "Warning", message: "Review the recipient address"},
  {tone: "red", label: "Error", message: "Couldn't save changes"},
];

type SheetDemo = (typeof SHEET_OPTIONS)[number]["name"];

function Section({title, id, children}: {title: string; id?: string; children: ReactNode}) {
  return (
    <section className={s.section} id={id}>
      <Text as="h2" variant="caps" color="var(--dim)">
        {title}
      </Text>
      {children}
    </section>
  );
}

function Cell({label, children}: {label: string; children: ReactNode}) {
  return (
    <div className={s.cell}>
      {children}
      <Text variant="meta" color="var(--dim)" className={s.cellLabel} title={label}>
        {label}
      </Text>
    </div>
  );
}

function AppShellPreview() {
  return (
    <AppShell
      product="Sky"
      homeHref="https://pi.cp0x.com/"
      nav={[
        {label: "Home", href: "https://pi.cp0x.com/"},
        {label: "Interfaces", href: "#savings", active: true},
        {label: "Referrals", href: "https://cp0x.com/"},
      ]}
      actions={(
        <>
          <IconButton icon="allChains" aria-label="Network" onClick={() => showToast("Ethereum network")} />
          <Button height={40} title="Connect" onClick={() => showToast("Wallet connection is simulated in this preview")} />
        </>
      )}
      footerLinks={[
        {label: "Open source", href: "https://github.com/cp0x-org"},
        {label: "Licences", href: "https://github.com/cp0x-org/pi-ui/blob/HEAD/LICENSE"},
      ]}
      donate={[
        {label: "ETH", address: ADDRESS},
        {label: "BTC", address: "bc1qdemo0notarealaddress0donotsend0000000"},
      ]}
      socials={[
        {label: "Telegram", href: "https://t.me/cp0xdotcom", icon: <Icon name="send" size={18} />},
        {label: "X", href: "https://x.com/cp0xdotcom", icon: <span className={s.socialGlyph} aria-hidden="true">𝕏</span>},
      ]}
    >
      <Card id="savings" className={s.shellContent} padding={20}>
        <Text as="h1" variant="title">Supply USDS</Text>
      </Card>
      <Toaster />
    </AppShell>
  );
}

function Preview() {
  const bp = useBreakpoint();
  const [on, setOn] = useState(true);
  const [amount, setAmount] = useState("250");
  const [address, setAddress] = useState("");
  const [sheet, setSheet] = useState<SheetDemo | null>(null);
  const [locked, setLocked] = useState(true);
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const latestToast = useRef<number>(null);
  const close = () => setSheet(null);
  const addressTone = !address ? "neutral" : /^0x[0-9a-f]{40}$/i.test(address) ? "valid" : "invalid";
  const overBalance = Number(amount) > Number(BALANCE);
  const announce = () => {
    latestToast.current = showToast("Changes saved", {tone: "green"});
  };

  return (
    <main className={s.page}>
      <header className={s.head}>
        <Text as="h1" variant="hero">cp0x UI kit</Text>
        <Text variant="small" color="var(--muted)">
          <Text weight={600}>{bp}</Text> · phone &lt; 640 ≤ tablet &lt; 1024 ≤ desktop
        </Text>
      </header>

      <Section title="AppShell" id="appshell">
        <iframe className={s.shellFrame} src="./?demo=appshell" title="Sky AppShell example" allow="clipboard-write" />
      </Section>

      <Section title="Type scale" id="type-scale">
        <div className={s.col}>
          {(Object.keys(scale) as TextVariant[]).map((variant) => (
            <div key={variant} className={s.spread}>
              <Text variant={variant}>
                {variant === "balance" ? "$12,480.06" : variant === "amount" ? "0.07841" : `${variant} · Cp0xGrotesk 0123456789`}
              </Text>
              <Text variant="meta" color="var(--dim)" tabular>
                {scale[variant].size}px · {scale[variant].weight} · {scale[variant].tracking}
              </Text>
            </div>
          ))}
          <Text lines={1} style={{maxWidth: 260}}>
            One line of text ends with an ellipsis when it runs past the available width.
          </Text>
          <Text lines={2} style={{maxWidth: 260}} color="var(--ink2)">
            Two lines of text can describe a longer message while keeping the height of a row predictable on smaller screens.
          </Text>
          <Text variant="small" selectable tabular>{ADDRESS}</Text>
          <Text lang="zh-Hans">系统字体示例 · Cp0xGrotesk 0123456789</Text>
        </div>
      </Section>

      <Section title="Colors">
        <div className={s.grid}>
          {Object.entries(colors).map(([name, value]) => (
            <div key={name} className={s.swatch}>
              <span className={s.chip} style={{background: value}} />
              <span>
                <Text variant="small" weight={500}>{name}</Text>
                <br />
                <Text variant="meta" color="var(--dim)" tabular>{value}</Text>
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Icons (24 · 16 · 12)">
        <div className={s.row}>
          {ICON_NAMES.map((name) => (
            <Cell key={name} label={name}>
              <span className={s.iconSizes}>
                <Icon name={name} />
                <Icon name={name} size={16} />
                <Icon name={name} size={12} color="var(--accent)" />
              </span>
            </Cell>
          ))}
        </div>
      </Section>

      <Section title="Buttons">
        {(["primary", "secondary", "ghost"] as const).map((kind) => (
          <div key={kind} className={s.row}>
            <Button kind={kind} height={54} title={kind[0].toUpperCase() + kind.slice(1)} onClick={announce} />
            <Button kind={kind} title="Refresh" icon="refresh" onClick={announce} />
            <Button kind={kind} height={40} title="Back" icon="back" iconPosition="left" onClick={announce} />
            <LinkButton kind={kind} title="Type scale" href="./#type-scale" />
            <Button kind={kind} title="Saving changes" loading />
            <Button kind={kind} title="Disabled" disabled />
          </div>
        ))}
        <Button block height={54} title="Save changes (full width)" onClick={announce} />
        <div className={s.row}>
          <IconButton icon="refresh" aria-label="Refresh" onClick={announce} />
          <IconButton icon="gear" aria-label="Settings" onClick={() => setSheet("dialog")} />
          <IconButton icon="check" aria-label="Accept" size={34} iconSize={15} iconColor="var(--green)" variant="flat" onClick={announce} />
          <IconButton icon="refresh" aria-label="Refresh (disabled)" disabled />
        </div>
      </Section>

      <Section title="Chips and copy">
        <div className={s.row}>
          <Chip size="sm" label="Max" onClick={() => setAmount(BALANCE)} />
          <Chip size="sm" label="Max" disabled />
          <Chip label="Use sample" onClick={() => setAddress(ADDRESS)} />
          <Chip label="Unavailable" disabled />
          <CopyButton value={ADDRESS} aria-label="Copy address" />
          <CopyButton value={BALANCE} label="Copy" aria-label="Copy balance" />
        </div>
      </Section>

      <Section title="Tags, badges, and tooltips">
        <div className={s.row}>
          {(["accent", "green", "muted", "amber", "red"] satisfies Tone[]).map((tone) => (
            <Tag key={tone} tone={tone}>{tone}</Tag>
          ))}
          <Tag tone="accent" title="This tag has a tooltip">With tooltip</Tag>
        </div>
        <div className={s.row}>
          {(["best", "fastest", "contracts", "node", "api", "warning"] satisfies BadgeKind[]).map((kind) => (
            <Badge key={kind} kind={kind} />
          ))}
          <Badge kind="warning" title="The details could change.">Estimate</Badge>
        </div>
        <div className={s.row}>
          <Tooltip content="Shown above on hover or keyboard focus">
            <Button kind="ghost" height={40} title="Top tooltip" />
          </Tooltip>
          <Tooltip content="Shown below when there is room" side="bottom">
            <Button kind="ghost" height={40} title="Bottom tooltip" />
          </Tooltip>
        </div>
      </Section>

      <Section title="Inputs">
        <div className={s.grid2}>
          <div className={s.col}>
            <Field label="Search" placeholder="Find an item" leading={<Icon name="search" size={16} />} />
            <Field
              label="Recipient address"
              frame="address"
              placeholder="0x…"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              tone={addressTone}
              hint={addressTone === "valid" ? "Valid address format." : "Enter a hexadecimal address or use the sample."}
              hintColor={addressTone === "valid" ? "var(--green)" : undefined}
              error={addressTone === "invalid" ? "Enter 0x followed by 40 hexadecimal characters." : null}
              trailing={address
                ? <IconButton icon="close" aria-label="Clear address" size={36} iconSize={13} variant="flat" onClick={() => setAddress("")} />
                : <Chip label="Sample" onClick={() => setAddress(ADDRESS)} />}
            />
            <Field label="Invalid address" frame="address" value="0x123" error="This address is too short." readOnly />
            <Field label="Disabled" value="0x71C7…976F" disabled readOnly />
          </div>
          <Card className={s.col}>
            <div className={s.spread}>
              <Text variant="caps" color="var(--dim)">Amount</Text>
              <div className={s.row}>
                <Text variant="meta" color="var(--muted)" tabular>Balance {BALANCE}</Text>
                <Chip size="sm" label="Max" onClick={() => setAmount(BALANCE)} />
              </div>
            </div>
            <AmountInput
              aria-label="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
              invalid={overBalance}
            />
            <Text variant="meta" color={overBalance ? "var(--red)" : "var(--dim)"} tabular style={{textAlign: "right"}}>
              {overBalance ? "Insufficient balance" : `≈ $${amount || "0.00"}`}
            </Text>
            <Divider />
            <div className={s.amountExamples}>
              <AmountText value="0.07841" />
              <AmountText value="1234567.891234" />
              <AmountText value="98765432101.123456" />
              <AmountText value={null} />
            </div>
          </Card>
        </div>
      </Section>

      <Section title="Switch">
        <div className={s.row}>
          <Cell label="Toggle">
            <Switch checked={on} onChange={setOn} aria-label="Toggle" />
          </Cell>
          <Cell label="Inverse">
            <Switch checked={!on} onChange={(checked) => setOn(!checked)} aria-label="Inverse" />
          </Cell>
          <Cell label="Disabled on">
            <Switch checked disabled onChange={setOn} aria-label="Disabled on" />
          </Cell>
          <Cell label="Disabled off">
            <Switch checked={false} disabled onChange={setOn} aria-label="Disabled off" />
          </Cell>
        </div>
      </Section>

      <Section title="Loading">
        <div className={s.grid2}>
          <Card className={s.col}>
            <div className={s.row}>
              <Spinner />
              <Spinner size={16} color="var(--muted)" />
              <Spinner size={28} color="var(--green)" label="Loading" />
            </div>
            <Skeleton width="70%" height={14} />
            <Skeleton width="45%" height={11} />
            <Skeleton width={110} height={26} radius={14} />
          </Card>
          <ReviewSkeleton label="Loading review…" />
        </div>
      </Section>

      <Section title="Surfaces">
        <div className={s.grid2}>
          <Card className={s.col}>
            <Text variant="listTitle">Card</Text>
            <Divider inset={4} />
            <div className={s.row}>
              <Text variant="meta" color="var(--muted)">Left</Text>
              <Divider vertical style={{height: 18}} />
              <Text variant="meta" color="var(--muted)">Right</Text>
            </div>
          </Card>
          <div className={s.glassDemo}>
            <div className={s.row}>
              <Glass className={s.glassPill}>
                <Icon name="cloud" size={15} color="var(--ink2)" />
                <Text variant="small" weight={600}>Glass</Text>
              </Glass>
              <Glass dark className={s.glassPill}>
                <Icon name="activity" size={15} color="var(--ink2)" />
                <Text variant="small" weight={600}>Glass dark</Text>
              </Glass>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Review card, tiles, and facts">
        <div className={s.grid2}>
          <TxReviewCard rows={REVIEW} />
          <Card className={s.col} padding={16}>
            <SheetHeader icon={<Icon name="send" size={22} />} title="Transfer details" sub="Reference 0125" />
            <Tiles
              tiles={[
                {k: "Amount", v: "250.00", action: <CopyButton value="250.00" aria-label="Copy amount" size={28} />},
                {k: "Status", v: "Pending", tone: "amber"},
              ]}
            />
            <Tiles tiles={[{k: "Completed", v: "12", tone: "green"}, {k: "Failed", v: "1", tone: "red"}]} />
            <Facts facts={[{k: "Source", v: "Main account"}, {k: "Destination", v: "Savings"}, {k: "Recipient", v: "0x71C7…976F"}]} />
          </Card>
        </div>
      </Section>

      <Section title="Sheets">
        <div className={s.row}>
          {SHEET_OPTIONS.map(({name, title}) => (
            <Button key={name} kind="secondary" title={title} onClick={() => {
              setLocked(true);
              setQuery("");
              setSheet(name);
            }} />
          ))}
        </div>
      </Section>

      <Section title="Toasts">
        <div className={s.row}>
          {TOASTS.map(({tone, label, message}) => (
            <Button key={tone} kind="secondary" title={label} onClick={() => {
              latestToast.current = showToast(message, {tone});
            }} />
          ))}
          <Button kind="ghost" title="Dismiss latest" onClick={() => {
            if (latestToast.current !== null) dismissToast(latestToast.current);
          }} />
        </div>
      </Section>

      <Section title="MUI" id="mui">
        <MuiPreview />
      </Section>

      <Sheet open={sheet === "dialog"} onClose={close} label="Review transfer" width={440} phoneHeight="tall">
        <div className={s.col}>
          <SheetHeader icon={<Icon name="send" size={22} />} title="Review transfer" sub="Main account → Savings" onClose={close} />
          <TxReviewCard rows={REVIEW} compact />
          <Button block height={54} title="Confirm" onClick={() => {
            close();
            announce();
          }} />
        </div>
      </Sheet>

      <Sheet open={sheet === "drawer"} onClose={close} label="Activity" width={380} placement="drawer" phoneHeight="half">
        <div className={s.col}>
          <SheetHeader title="Activity" onClose={close} />
          <Facts facts={[{k: "Today", v: "Transfer pending"}, {k: "Yesterday", v: "Transfer completed"}]} />
        </div>
      </Sheet>

      <Sheet open={sheet === "flush"} onClose={close} label="Activity log" width={480} phoneHeight="full" flush initialFocus={search}>
        <div className={s.flushHeader}>
          <SheetHeader title="Activity log" onBack={close} onClose={close} />
          <Field
            ref={search}
            placeholder="Filter activity"
            aria-label="Filter activity"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Divider />
        <ul className={s.list}>
          {Array.from({length: 30}, (_, i) => `Transfer ${i + 1}`)
            .filter((item) => item.toLowerCase().includes(query.toLowerCase()))
            .map((item) => (
              <li className={s.listItem} key={item}>
                <Icon name="activity" size={16} />
                <Text variant="listTitle">{item}</Text>
              </li>
            ))}
        </ul>
      </Sheet>

      <Sheet open={sheet === "locked"} onClose={close} label="Update in progress" locked={locked} width={440}>
        <div className={s.col}>
          <SheetHeader
            title={locked ? "Update in progress" : "Update complete"}
            sub={locked ? "Finish the update to enable closing." : undefined}
            onClose={locked ? undefined : close}
          />
          {locked && <Spinner label="Updating" />}
          <Button block title={locked ? "Finish (unlock)" : "Close"} onClick={locked ? () => setLocked(false) : close} />
        </div>
      </Sheet>

      <Toaster />
    </main>
  );
}

const demo = new URLSearchParams(window.location.search).get("demo");
createRoot(document.getElementById("root")!).render(demo === "appshell" ? <AppShellPreview /> : <Preview />);
