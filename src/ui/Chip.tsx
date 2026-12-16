/** Small accent buttons with 8 px of hit slop. */
import type {ButtonHTMLAttributes} from "react";
import {cx} from "./cx.js";
import s from "./Chip.module.css";

/** Props of an accent chip; "sm" = the MAX look, "md" = the 36 px Paste look. */
export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label: string;
  size?: "sm" | "md";
}

export function Chip({label, size = "md", className, type = "button", ...rest}: ChipProps) {
  return (
    <button {...rest} type={type} className={cx(s.chip, s[size], className)}>
      {label}
    </button>
  );
}
