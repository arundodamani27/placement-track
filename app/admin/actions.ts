"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, type ReviewStatus } from "@/lib/supabase/admin";

const REVIEWABLE_TABLES = ["companies", "drives", "experiences"] as const;
type ReviewableTable = (typeof REVIEWABLE_TABLES)[number];

const DECISIONS: ReviewStatus[] = ["approved", "rejected", "pending"];

export type ReviewActionState = {
  ok: boolean;
  message: string;
};

export async function reviewSubmission(
  _prev: ReviewActionState | null,
  formData: FormData,
): Promise<ReviewActionState> {
  const table = formData.get("table");
  const id = formData.get("id");
  const decision = formData.get("decision");

  if (
    !REVIEWABLE_TABLES.includes(table as ReviewableTable) ||
    typeof id !== "string" ||
    !id ||
    !DECISIONS.includes(decision as ReviewStatus)
  ) {
    return { ok: false, message: "Invalid review request." };
  }

  // Server Actions are reachable by direct POST, so always re-check.
  const { supabase, user, isAdmin } = await requireAdmin();

  if (!user || !isAdmin) {
    return { ok: false, message: "Only admins can review submissions." };
  }

  const { data, error } = await supabase
    .from(table as ReviewableTable)
    .update({ status: decision })
    .eq("id", id)
    .select("id");

  if (error) {
    console.error(`Review of ${table}/${id} failed:`, error.message);
    return {
      ok: false,
      message:
        error.code === "23514"
          ? `The database does not accept the status "${decision}". Run supabase/admin-approval.sql.`
          : "Could not update this submission. Please try again.",
    };
  }

  // RLS silently filters rows it won't let us update.
  if (!data || data.length === 0) {
    return {
      ok: false,
      message:
        "Nothing was updated. The item may be gone, or the database policy does not allow admins to update it (see supabase/admin-approval.sql).",
    };
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");

  const verb =
    decision === "approved"
      ? "Approved"
      : decision === "rejected"
        ? "Rejected"
        : "Moved back to pending";

  return { ok: true, message: `${verb}.` };
}
