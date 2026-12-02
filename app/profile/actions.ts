"use server";

import { revalidatePath } from "next/cache";
import { BRANCHES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export type ProfileFormState = { ok: boolean; message: string };

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function saveProfile(
  _prev: ProfileFormState | null,
  formData: FormData,
): Promise<ProfileFormState> {
  const fullName = text(formData, "full_name");
  const branch = text(formData, "branch");
  const yearRaw = text(formData, "graduation_year");
  const placedCompany = text(formData, "placed_company");
  const bio = text(formData, "bio");
  const linkedin = text(formData, "linkedin_url");
  const contactEmail = text(formData, "contact_email").toLowerCase();
  const openToHelp = formData.get("open_to_help") === "on";

  const fail = (message: string) => ({ ok: false, message });

  if (!fullName) return fail("Please enter your name.");
  if (fullName.length > 100) return fail("Name must be under 100 characters.");
  if (branch && !(BRANCHES as readonly string[]).includes(branch))
    return fail("Choose a branch from the list.");

  const year = yearRaw ? Number(yearRaw) : null;
  if (year !== null && (!Number.isInteger(year) || year < 2000 || year > 2100))
    return fail("Choose a valid graduation year.");

  if (placedCompany.length > 150) return fail("Company must be under 150 characters.");
  if (bio.length > 1000) return fail("Keep your bio under 1000 characters.");

  if (linkedin && !/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s/]+\/?$/i.test(linkedin))
    return fail("LinkedIn link should look like https://www.linkedin.com/in/your-name");

  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail))
    return fail("Enter a valid contact email, or leave it blank.");

  if (openToHelp && !linkedin && !contactEmail)
    return fail("To be listed as open to help, add a LinkedIn link or contact email so juniors can reach you.");

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return fail("Your session has expired. Please log in again.");

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: fullName,
    branch: branch || null,
    graduation_year: year,
    placed_company: placedCompany || null,
    bio: bio || null,
    linkedin_url: linkedin || null,
    contact_email: contactEmail || null,
    open_to_help: openToHelp,
  });

  if (error) {
    console.error("Profile save failed:", error.message);
    return fail(
      error.code === "42P01" || error.code === "PGRST205"
        ? "Profiles aren't set up yet. Ask an admin to run supabase/profiles.sql."
        : "Could not save your profile. Please try again.",
    );
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Profile saved." };
}
