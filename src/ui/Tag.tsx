/** Small uppercase labels that use the theme’s colour pairs. */
import type {ReactNode} from "react";
import type {TagProps, Tone} from "../contracts.js";
import {cx} from "./cx.js";
import {Tooltip} from "./Tooltip.js";
import s from "./Tag.module.css";

/** A coloured tag; `title` becomes a hover/focus tooltip. */
export function Tag({children, tone, title}: TagProps) {
  const tag = <span className={cx(s.tag, s[tone])}>{children}</span>;
  return title ? <Tooltip content={title}>{tag}</Tooltip> : tag;
}

/** Named badges the screens use, so "Best"/"Fastest" look the same everywhere. */
export type BadgeKind = "best" | "fastest" | "contracts" | "node" | "api" | "warning";

/** Props of a named badge; `children` overrides the default label. */
export interface BadgeProps {
  kind: BadgeKind;
  children?: ReactNode;
  title?: string;
}

const BADGE: Record<BadgeKind, {tone: Tone; label: string}> = {
  best: {tone: "accent", label: "Best"},
  fastest: {tone: "green", label: "Fastest"},
  contracts: {tone: "green", label: "On-chain"},
  node: {tone: "accent", label: "Node"},
  api: {tone: "muted", label: "API"},
  warning: {tone: "amber", label: "Check"},
};

export function Badge({kind, children, title}: BadgeProps) {
  const b = BADGE[kind];
  return (
    <Tag tone={b.tone} title={title}>
      {children ?? b.label}
    </Tag>
  );
}
