
import { createClient } from "@/lib/supabase/server";

export async function getDrives() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("drives")
    .select(`
      id,
      company_id,
      role,
      package,
      eligibility,
      drive_date,
      selection_process,
      status,
      companies (
        id,
        name
      )
    `)
    .eq("status", "approved")
    .order("drive_date", {
      ascending: true,
      nullsFirst: false,
    });

  if (error) {
    console.error("Failed to fetch drives:", error);
    throw error;
  }

  return data ?? [];
}
