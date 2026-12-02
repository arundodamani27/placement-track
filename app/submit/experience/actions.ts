"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ExperienceFormState = {
  ok: boolean;
  message: string;
};

const LIMITS = {
  rounds: 300,
  experienceMin: 100,
  experienceMax: 8000,
  tips: 3000,
};

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function submitExperience(
  _prev: ExperienceFormState | null,
  formData: FormData,
): Promise<ExperienceFormState> {
  const values = {
    driveId: text(formData, "drive_id"),
    rounds: text(formData, "rounds"),
    experience: text(formData, "experience"),
    tips: text(formData, "tips"),
  };
  const fail = (message: string): ExperienceFormState => ({ ok: false, message });

  if (!values.driveId) return fail("Choose the drive you attended.");
  if (values.rounds.length > LIMITS.rounds)
    return fail(`Keep the rounds summary under ${LIMITS.rounds} characters.`);
  if (values.experience.length < LIMITS.experienceMin)
    return fail(
      `Please write at least ${LIMITS.experienceMin} characters about your experience so juniors can learn from it.`,
    );
  if (values.experience.length > LIMITS.experienceMax)
    return fail(`Keep the experience under ${LIMITS.experienceMax} characters.`);
  if (values.tips.length > LIMITS.tips)
    return fail(`Keep the tips under ${LIMITS.tips} characters.`);

  const supabase = await createClient();

  // Server Actions can be called directly, so verify the user here too.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return fail("Your session has expired. Please log in again.");

  if (!user.email_confirmed_at || !user.email?.toLowerCase().endsWith("@sjec.ac.in")) {
    return fail("Only verified @sjec.ac.in accounts can share experiences.");
  }

  // The drive must exist and be published.
  const { data: drive, error: driveError } = await supabase
    .from("drives")
    .select("id")
    .eq("id", values.driveId)
    .eq("status", "approved")
    .maybeSingle();

  if (driveError || !drive) return fail("That drive could not be found. Pick one from the list.");

  // One write-up per student per drive.
  const { data: existing } = await supabase
    .from("experiences")
    .select("id, status")
    .eq("drive_id", values.driveId)
    .eq("created_by", user.id)
    .limit(1);

  if (existing && existing.length > 0) {
    return fail(
      existing[0].status === "pending"
        ? "You've already shared an experience for this drive. It's waiting for review."
        : "You've already shared an experience for this drive.",
    );
  }

  const { error: insertError } = await supabase.from("experiences").insert({
    drive_id: values.driveId,
    rounds: values.rounds || null,
    experience: values.experience,
    tips: values.tips || null,
    created_by: user.id,
    status: "pending",
  });

  if (insertError) {
    console.error("Experience submission failed:", insertError.message);
    return fail(
      insertError.code === "42501"
        ? "The database didn't allow this submission. Ask an admin to run supabase/admin-approval.sql."
        : "Could not submit your experience. Please try again.",
    );
  }

  revalidatePath("/admin", "layout");

  return {
    ok: true,
    message:
      "Thank you! Your experience was submitted and will appear on the drive page once a placement coordinator approves it.",
  };
}
