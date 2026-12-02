import Link from "next/link";
import AdminHeader from "@/components/admin/AdminHeader";
import StatsCard from "@/components/admin/StatsCard";
import { getStatusCounts } from "@/lib/queries/admin";
import { getAdminOrRedirect } from "@/lib/supabase/admin";

export default async function AdminPage() {
  const { supabase } = await getAdminOrRedirect();

  const [companies, drives, experiences] = await Promise.all([
    getStatusCounts(supabase, "companies"),
    getStatusCounts(supabase, "drives"),
    getStatusCounts(supabase, "experiences"),
  ]);

  const queues = [
    { href: "/admin/companies", label: "Companies", description: "New company suggestions", counts: companies },
    { href: "/admin/drives", label: "Drives", description: "Recruitment drives to review", counts: drives },
    { href: "/admin/experiences", label: "Experiences", description: "Interview write-ups from seniors", counts: experiences },
  ];

  const totalPending = queues.reduce((sum, q) => sum + q.counts.pending, 0);

  return (
    <section>
      <AdminHeader
        eyebrow="Moderation workspace"
        title="Keep the placement record honest."
        description="Students only see companies, drives and experiences after you approve them."
      />

      <p
        className={`mt-6 w-fit rounded-full border px-3 py-1 text-xs font-semibold ${
          totalPending > 0
            ? "border-warning/30 bg-warning/10 text-warning"
            : "border-success/30 bg-success/10 text-success"
        }`}
      >
        {totalPending > 0
          ? `${totalPending} ${totalPending === 1 ? "item" : "items"} waiting for review`
          : "All caught up"}
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        {queues.map((q) => (
          <StatsCard
            key={q.href}
            href={q.href}
            label={q.label}
            description={q.description}
            pending={q.counts.pending}
            approved={q.counts.approved}
          />
        ))}
      </div>

      {totalPending === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-10 text-center">
          <p className="text-sm text-muted">
            When students submit companies, drives or experiences, they&apos;ll show up here.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
          >
            Back to public site
          </Link>
        </div>
      )}
    </section>
  );
}
