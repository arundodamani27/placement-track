import AdminHeader, { EmptyQueue, Field, QueueError } from "@/components/admin/AdminHeader";
import ApprovalActions from "@/components/admin/ApprovalActions";
import { getStatusCounts } from "@/lib/queries/admin";
import { getAdminOrRedirect, parseReviewStatus } from "@/lib/supabase/admin";
import { displayName, getProfilesByIds } from "@/lib/queries/profiles";
import { formatDate, one } from "@/lib/utils";

type Props = {
  searchParams: Promise<{ status?: string }>;
};

export default async function AdminDrivesPage({ searchParams }: Props) {
  const { supabase } = await getAdminOrRedirect();
  const status = parseReviewStatus((await searchParams).status);

  const [counts, { data: drives, error }] = await Promise.all([
    getStatusCounts(supabase, "drives"),
    supabase
      .from("drives")
      .select(
        "id, role, package, eligibility, drive_date, selection_process, status, created_at, created_by, companies ( name, status )",
      )
      .eq("status", status)
      .order("created_at", { ascending: status === "pending" }),
  ]);

  const submitters = await getProfilesByIds(supabase, (drives ?? []).map((row) => row.created_by));

  if (error) console.error("Admin drives query failed:", error.message);

  return (
    <section>
      <AdminHeader
        title="Placement drives"
        description="Confirm the role, package and date match what the placement cell announced before approving."
        tabs={{ basePath: "/admin/drives", current: status, counts }}
      />

      {error ? (
        <QueueError />
      ) : !drives?.length ? (
        <EmptyQueue status={status} noun="drives" />
      ) : (
        <ul className="mt-8 space-y-4">
          {drives.map((drive) => {
            const company = one(drive.companies);
            const companyName = company?.name ?? "Unknown company";
            return (
              <li
                key={drive.id}
                className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-card sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-primary">{companyName}</p>
                  <h2 className="mt-1 text-lg font-semibold text-foreground">{drive.role}</h2>
                  <p className="mt-1 text-xs text-muted">
                    Submitted {formatDate(drive.created_at) ?? "—"} by{" "}
                  {drive.created_by && submitters.has(drive.created_by) ? (
                    <a href={`/seniors/${drive.created_by}`} className="font-semibold text-primary hover:underline">
                      {displayName(submitters.get(drive.created_by))}
                    </a>
                  ) : (
                    "unknown student"
                  )}
                  </p>

                  {company && company.status !== "approved" && (
                    <p className="mt-3 rounded-lg bg-warning/10 px-3 py-2 text-xs font-semibold text-warning">
                      The company itself is {company.status}. Students won&apos;t see this drive until the company is approved too.
                    </p>
                  )}

                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Field label="Package" value={drive.package} />
                    <Field label="Drive date" value={formatDate(drive.drive_date)} />
                    <Field label="Eligibility" value={drive.eligibility} />
                    <Field label="Selection process" value={drive.selection_process} />
                  </dl>
                </div>

                <ApprovalActions
                  table="drives"
                  id={drive.id}
                  status={status}
                  label={`${drive.role} at ${companyName}`}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
