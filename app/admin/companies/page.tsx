import AdminHeader, { EmptyQueue, Field, QueueError } from "@/components/admin/AdminHeader";
import ApprovalActions from "@/components/admin/ApprovalActions";
import { getStatusCounts } from "@/lib/queries/admin";
import { getAdminOrRedirect, parseReviewStatus } from "@/lib/supabase/admin";
import { displayName, getProfilesByIds } from "@/lib/queries/profiles";
import { formatDate } from "@/lib/utils";

type Props = {
  searchParams: Promise<{ status?: string }>;
};

export default async function AdminCompaniesPage({ searchParams }: Props) {
  const { supabase } = await getAdminOrRedirect();
  const status = parseReviewStatus((await searchParams).status);

  const [counts, { data: companies, error }] = await Promise.all([
    getStatusCounts(supabase, "companies"),
    supabase
      .from("companies")
      .select("id, name, website, description, status, created_at, created_by")
      .eq("status", status)
      .order("created_at", { ascending: status === "pending" }),
  ]);

  const submitters = await getProfilesByIds(supabase, (companies ?? []).map((row) => row.created_by));

  if (error) console.error("Admin companies query failed:", error.message);

  return (
    <section>
      <AdminHeader
        title="Company suggestions"
        description="Check the name is spelled correctly and the company isn't already listed under another name before approving."
        tabs={{ basePath: "/admin/companies", current: status, counts }}
      />

      {error ? (
        <QueueError />
      ) : !companies?.length ? (
        <EmptyQueue status={status} noun="companies" />
      ) : (
        <ul className="mt-8 space-y-4">
          {companies.map((company) => (
            <li
              key={company.id}
              className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-card sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold text-foreground">{company.name}</h2>
                <p className="mt-1 text-xs text-muted">
                  Submitted {formatDate(company.created_at) ?? "—"} by{" "}
                  {company.created_by && submitters.has(company.created_by) ? (
                    <a href={`/seniors/${company.created_by}`} className="font-semibold text-primary hover:underline">
                      {displayName(submitters.get(company.created_by))}
                    </a>
                  ) : (
                    "unknown student"
                  )}
                </p>

                <dl className="mt-4 space-y-3">
                  {company.website && (
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Website</dt>
                      <dd className="mt-1 text-sm">
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all font-semibold text-primary hover:underline"
                        >
                          {company.website} ↗
                        </a>
                      </dd>
                    </div>
                  )}
                  <Field label="Description" value={company.description} />
                </dl>
              </div>

              <ApprovalActions
                table="companies"
                id={company.id}
                status={status}
                label={company.name}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
