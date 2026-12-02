import Link from "next/link";
import { redirect } from "next/navigation";
import { PROFILE_COLUMNS, type Profile } from "@/lib/queries/profiles";
import { createClient } from "@/lib/supabase/server";
import ProfileForm from "./ProfileForm";

export default async function MyProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", user.id)
    .maybeSingle();

  const profile = data as Profile | null;
  const metaName =
    typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  return (
    <div className="min-h-screen bg-background px-5 py-12 sm:px-8 md:py-16">
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/seniors"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover hover:underline"
          >
            <span aria-hidden="true">←</span>
            Seniors directory
          </Link>
          {profile && (
            <Link
              href={`/seniors/${user.id}`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              View my public profile →
            </Link>
          )}
        </div>

        <section className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Your profile
          </p>
          <h1 className="mt-3 font-(family-name:--font-display) text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Tell juniors who you are
          </h1>
          <p className="mt-4 text-sm leading-7 text-muted">
            Your name appears on the experiences you share. If you&apos;ve been
            through placements, switch on &ldquo;open to help&rdquo; so juniors
            can find you in the seniors directory.
          </p>

          <ProfileForm
            initial={{
              full_name: profile?.full_name || metaName,
              branch: profile?.branch ?? "",
              graduation_year: profile?.graduation_year ? String(profile.graduation_year) : "",
              placed_company: profile?.placed_company ?? "",
              bio: profile?.bio ?? "",
              linkedin_url: profile?.linkedin_url ?? "",
              contact_email: profile?.contact_email ?? "",
              open_to_help: profile?.open_to_help ?? false,
            }}
            collegeEmail={user.email ?? ""}
          />
        </section>
      </div>
    </div>
  );
}
