
import { createClient } from "@/lib/supabase/server";

export async function getExperiences(driveId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("experiences")
    .select("id, drive_id, rounds, experience, tips, status, created_at")
    .eq("drive_id", driveId)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch experiences:", error.message);
    return [];
  }

  return data ?? [];
}
