import AdminHeader, { EmptyQueue, Field, QueueError } from "@/components/admin/AdminHeader";
import ApprovalActions from "@/components/admin/ApprovalActions";
import { getStatusCounts } from "@/lib/queries/admin";
import { getAdminOrRedirect, parseReviewStatus } from "@/lib/supabase/admin";
import { displayName, getProfilesByIds } from "@/lib/queries/profiles";
import { formatDate, one } from "@/lib/utils";

type Props = {
  searchParams: Promise<{ status?: string }>;
};

export default async function AdminExperiencesPage({ searchParams }: Props) {
  const { supabase } = await getAdminOrRedirect();
  const status = parseReviewStatus((await searchParams).status);

  const [counts, { data: experiences, error }] = await Promise.all([
    getStatusCounts(supabase, "experiences"),
    supabase
      .from("experiences")
      .select(
        "id, rounds, experience, tips, status, created_at, created_by, drives ( role, companies ( name ) )",
      )
      .eq("status", status)
      .order("created_at", { ascending: status === "pending" }),
  ]);

  const submitters = await getProfilesByIds(supabase, (experiences ?? []).map((row) => row.created_by));

  if (error) console.error("Admin experiences query failed:", error.message);

  return (
    <section>
      <AdminHeader
        title="Interview experiences"
        description="Read the full write-up. Reject anything with leaked test papers, personal details of interviewers, or abusive language."
        tabs={{ basePath: "/admin/experiences", current: status, counts }}
      />

      {error ? (
        <QueueError />
      ) : !experiences?.length ? (
        <EmptyQueue status={status} noun="experiences" />
      ) : (
        <ul className="mt-8 space-y-4">
          {experiences.map((item) => {
            const drive = one(item.drives);
            const companyName = one(drive?.companies)?.name ?? "Unknown company";
            const title = `${drive?.role ?? "Drive"} at ${companyName}`;
            return (
              <li
                key={item.id}
                className="rounded-2xl border border-border bg-surface p-6 shadow-card"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-primary">{companyName}</p>
                    <h2 className="mt-1 text-lg font-semibold text-foreground">
                      {drive?.role ?? "Unknown drive"}
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      Submitted {formatDate(item.created_at) ?? "—"} by{" "}
                  {item.created_by && submitters.has(item.created_by) ? (
                    <a href={`/seniors/${item.created_by}`} className="font-semibold text-primary hover:underline">
                      {displayName(submitters.get(item.created_by))}
                    </a>
                  ) : (
                    "unknown student"
                  )}
                    </p>
                  </div>

                  <ApprovalActions
                    table="experiences"
                    id={item.id}
                    status={status}
                    label={title}
                  />
                </div>

                <dl className="mt-5 space-y-4 border-t border-border pt-5">
                  <Field label="Rounds" value={item.rounds} />
                  <Field label="Experience" value={item.experience} />
                  <Field label="Preparation tips" value={item.tips} />
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
