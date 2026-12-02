
import { createClient } from "@/lib/supabase/server";

export async function getCompanies() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("companies")
    .select("id, name, website, description, status, created_at")
    .eq("status", "approved")
    .order("name");

  if (error) {
    console.error("Failed to fetch companies:", error.message);
    return [];
  }

  return data ?? [];
}

export async function getCompanyById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("companies")
    .select("id, name, website, description, status, created_at")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch company:", error.message);
    return null;
  }

  return data;
}
