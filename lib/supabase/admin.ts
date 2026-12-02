import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const supabase = await createClient();

  // Validate the session with Supabase Auth.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase, user: null, isAdmin: false };
  }

  // RLS and the database function determine admin privileges.
  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");

  return {
    supabase,
    user,
    isAdmin: !adminError && isAdmin === true,
  };
}

/**
 * For admin pages: sends signed-out visitors to login and
 * non-admin students back to the public site.
 * Call it in every admin page, not only the layout — layouts
 * are not re-rendered on client-side navigation.
 */
export async function getAdminOrRedirect() {
  const result = await requireAdmin();

  if (!result.user) redirect("/login");
  if (!result.isAdmin) redirect("/");

  return { supabase: result.supabase, user: result.user };
}

export type ReviewStatus = "pending" | "approved" | "rejected";

export const REVIEW_STATUSES: ReviewStatus[] = [
  "pending",
  "approved",
  "rejected",
];

export function parseReviewStatus(value: unknown): ReviewStatus {
  return REVIEW_STATUSES.includes(value as ReviewStatus)
    ? (value as ReviewStatus)
    : "pending";
}
