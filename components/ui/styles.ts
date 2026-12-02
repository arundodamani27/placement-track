/** Shared class strings so every page's buttons and fields look the same. */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary shadow-sm hover:bg-primary-hover",
  secondary:
    "border border-border-strong bg-surface text-foreground hover:border-primary hover:text-primary",
  ghost: "text-muted hover:bg-surface-secondary hover:text-foreground",
  danger: "border border-danger/30 text-danger hover:bg-danger/10",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3.5 text-sm",
};

export function button(variant: ButtonVariant = "primary", size: ButtonSize = "md") {
  return `${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]}`;
}

export const input =
  "w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-light hover:border-border-strong focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60";

export const label = "mb-2 block text-sm font-semibold text-foreground";

export const hint = "mt-1.5 text-xs leading-5 text-muted";

export const card = "rounded-2xl border border-border bg-surface shadow-card";

export const cardInteractive = `${card} transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`;

export const textLink = "font-semibold text-primary hover:text-primary-hover hover:underline";
