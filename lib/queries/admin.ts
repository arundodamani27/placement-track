import type { SupabaseClient } from "@supabase/supabase-js";
import { REVIEW_STATUSES, type ReviewStatus } from "@/lib/supabase/admin";

export type ReviewTable = "companies" | "drives" | "experiences";

/** Row counts per status for one table, used by tabs and the dashboard. */
export async function getStatusCounts(
  supabase: SupabaseClient,
  table: ReviewTable,
): Promise<Record<ReviewStatus, number>> {
  const results = await Promise.all(
    REVIEW_STATUSES.map((status) =>
      supabase
        .from(table)
        .select("id", { count: "exact", head: true })
        .eq("status", status),
    ),
  );

  return Object.fromEntries(
    REVIEW_STATUSES.map((status, i) => [status, results[i].count ?? 0]),
  ) as Record<ReviewStatus, number>;
}
