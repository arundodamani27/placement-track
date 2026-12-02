import type { SupabaseClient } from "@supabase/supabase-js";

export const PROFILE_COLUMNS =
  "id, full_name, branch, graduation_year, placed_company, bio, linkedin_url, contact_email, open_to_help";

export type Profile = {
  id: string;
  full_name: string;
  branch: string | null;
  graduation_year: number | null;
  placed_company: string | null;
  bio: string | null;
  linkedin_url: string | null;
  contact_email: string | null;
  open_to_help: boolean;
};

/** Profiles keyed by user id. Missing table or rows just yields an empty map. */
export async function getProfilesByIds(
  supabase: SupabaseClient,
  ids: (string | null | undefined)[],
): Promise<Map<string, Profile>> {
  const unique = [...new Set(ids.filter((id): id is string => !!id))];
  if (unique.length === 0) return new Map();

  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .in("id", unique);

  if (error) {
    console.error("Failed to load profiles:", error.message);
    return new Map();
  }

  return new Map((data as Profile[]).map((p) => [p.id, p]));
}

/** "Batch of 2025" / "Class of 2027" depending on whether they've graduated. */
export function batchLabel(year: number | null, now = new Date()) {
  if (!year) return null;
  return year <= now.getFullYear() ? `Batch of ${year}` : `Class of ${year}`;
}

export function displayName(profile: Profile | null | undefined) {
  return profile?.full_name?.trim() || "SJEC student";
}
