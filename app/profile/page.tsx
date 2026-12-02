import Link from "next/link";
import { redirect } from "next/navigation";
import { PROFILE_COLUMNS, type Profile } from "@/lib/queries/profiles";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, PageShell } from "@/components/ui";
import { button, card } from "@/components/ui/styles";
import ProfileForm from "./ProfileForm";

export const metadata = { title: "My profile" };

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
    <PageShell width="narrow">
      <PageHeader
        eyebrow="Your profile"
        title="Tell juniors who you are"
        description="Your name appears on the experiences you share. If you've been through placements, switch on “open to help” so juniors can find you."
        actions={
          profile ? (
            <Link href={`/seniors/${user.id}`} className={button("secondary")}>
              View public profile
            </Link>
          ) : undefined
        }
      />
      <div className={`${card} mt-8 p-6 sm:p-8`}>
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
      </div>
    </PageShell>
  );
}
