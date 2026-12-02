import type { ReactNode } from "react";
import { Icon } from "@/components/ui";

const points = [
  "Read how seniors cleared each round",
  "See every company that has visited SJEC",
  "Reach seniors who've offered to help",
];

/** Two-column sign-in / sign-up layout: message on the left, form on the right. */
export default function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-2">
      <aside className="hidden lg:block">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">PlacementTrack · SJEC</p>
        <p className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight text-foreground">
          Learn from the batch
          <span className="block italic text-primary">that went before you.</span>
        </p>
        <ul className="mt-8 space-y-4">
          {points.map((p) => (
            <li key={p} className="flex items-center gap-3 text-muted">
              <span className="flex size-7 items-center justify-center rounded-full bg-success/10 text-success">
                <Icon name="check" className="size-4" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </aside>

      <section className="mx-auto w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-7 border-t border-border pt-5 text-center text-sm text-muted">{footer}</div>}
      </section>
    </div>
  );
}
