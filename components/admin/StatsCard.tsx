import Link from "next/link";

type Props = {
  href: string;
  label: string;
  description: string;
  pending: number;
  approved: number;
};

export default function StatsCard({ href, label, description, pending, approved }: Props) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-border bg-surface p-6 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p
          className={`font-mono text-3xl font-medium ${
            pending > 0 ? "text-warning" : "text-foreground"
          }`}
        >
          {pending}
        </p>
      </div>
      <p className="mt-3 text-sm text-muted">{description}</p>
      <p className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
        <span>{approved} published</span>
        <span className="font-semibold text-primary transition group-hover:translate-x-0.5">
          Review →
        </span>
      </p>
    </Link>
  );
}
