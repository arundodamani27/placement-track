import Link from "next/link";
import { Alert, EmptyState } from "@/components/ui";
import { REVIEW_STATUSES, type ReviewStatus } from "@/lib/supabase/admin";

type Props = {
  eyebrow?: string;
  title: string;
  description: string;
  /** When set, shows Pending / Approved / Rejected tabs linking to ?status=. */
  tabs?: {
    basePath: string;
    current: ReviewStatus;
    counts: Record<ReviewStatus, number>;
  };
};

const tabLabels: Record<ReviewStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export default function AdminHeader({ eyebrow, title, description, tabs }: Props) {
  return (
    <header className="border-b border-border pb-6">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
        {eyebrow ?? "Moderation"}
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{description}</p>

      {tabs && (
        <div role="tablist" className="mt-6 flex flex-wrap gap-2">
          {REVIEW_STATUSES.map((status) => {
            const active = status === tabs.current;
            return (
              <Link
                key={status}
                role="tab"
                aria-selected={active}
                href={status === "pending" ? tabs.basePath : `${tabs.basePath}?status=${status}`}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                  active
                    ? "border-primary bg-primary text-on-primary"
                    : "border-border text-muted hover:border-border-strong hover:text-foreground"
                }`}
              >
                {tabLabels[status]}
                <span
                  className={`rounded-full px-2 text-xs ${
                    active ? "bg-on-primary/20" : "bg-surface-secondary"
                  }`}
                >
                  {tabs.counts[status]}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}

export function EmptyQueue({ status, noun }: { status: ReviewStatus; noun: string }) {
  const text =
    status === "pending"
      ? `No ${noun} waiting for review. You're all caught up.`
      : `No ${status} ${noun} yet.`;

  return (
    <div className="mt-8">
      <EmptyState title={status === "pending" ? "All caught up" : "Nothing here"}>{text}</EmptyState>
    </div>
  );
}

export function QueueError() {
  return (
    <div className="mt-8">
      <Alert>
        Could not load submissions. Check that the admin policies in
        supabase/admin-approval.sql have been applied.
      </Alert>
    </div>
  );
}

export function Field({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 whitespace-pre-line text-sm leading-6 text-foreground">{value}</dd>
    </div>
  );
}
