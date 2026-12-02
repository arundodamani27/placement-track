import Link from "next/link";
import { notFound } from "next/navigation";
import ContactLinks from "@/components/ContactLinks";
import { Avatar, Badge, BackLink, PageShell, SectionHeading } from "@/components/ui";
import { button, card, cardInteractive } from "@/components/ui/styles";
import { PROFILE_COLUMNS, batchLabel, displayName, type Profile } from "@/lib/queries/profiles";
import { createClient } from "@/lib/supabase/server";
import { formatDate, one } from "@/lib/utils";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function SeniorProfilePage({ params }: Props) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const [{ data: { user } }, { data }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", id).maybeSingle(),
  ]);

  const profile = data as Profile | null;
  if (!profile) notFound();

  const { data: experiences } = await supabase
    .from("experiences")
    .select("id, rounds, created_at, drives ( id, role, drive_date, status, companies ( name ) )")
    .eq("created_by", id)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  const isMe = user?.id === id;
  const hasContact = !!(profile.linkedin_url || profile.contact_email);

  return (
    <PageShell width="narrow">
      <BackLink href="/seniors">Seniors directory</BackLink>

      <section className={`${card} mt-6 p-6 sm:p-8`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar name={profile.full_name} size="lg" />
            <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
              {displayName(profile)}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {[profile.branch, batchLabel(profile.graduation_year)].filter(Boolean).join(" · ") || "SJEC"}
            </p>
            {profile.open_to_help && (
              <div className="mt-3"><Badge tone="success">Open to helping juniors</Badge></div>
            )}
            </div>
          </div>
          {isMe && (
            <Link href="/profile" className={button("secondary", "sm")}>
              Edit profile
            </Link>
          )}
        </div>

        {profile.placed_company && (
          <p className="mt-6 text-sm">
            <span className="text-muted">Placed at </span>
            <span className="font-semibold text-foreground">{profile.placed_company}</span>
          </p>
        )}
        {profile.bio && <p className="mt-4 whitespace-pre-line text-sm leading-7 text-foreground">{profile.bio}</p>}

        <div className="mt-6 border-t border-border pt-6">
          {hasContact ? (
            <>
              <p className="mb-3 text-sm font-semibold text-foreground">Get in touch</p>
              <ContactLinks profile={profile} size="md" />
              <p className="mt-3 text-xs leading-5 text-muted">
                Introduce yourself, say which drive or topic you&apos;re asking about, and keep it short.
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              {isMe ? "Add a LinkedIn link or contact email so juniors can reach you." : "This student hasn't shared contact details."}
            </p>
          )}
        </div>
      </section>

      <section className="mt-10">
        <SectionHeading title="Experiences shared" />
        {!experiences?.length ? (
          <p className="mt-3 text-sm text-muted">No published experiences yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {experiences.map((exp) => {
              const drive = one(exp.drives);
              if (!drive || drive.status !== "approved") return null;
              const company = one(drive.companies)?.name ?? "Unknown company";
              return (
                <li key={exp.id}>
                  <Link
                    href={`/drives/${drive.id}`}
                    className={`${cardInteractive} block p-5`}
                  >
                    <p className="text-sm font-semibold text-primary">{company}</p>
                    <p className="mt-1 font-semibold text-foreground">{drive.role}</p>
                    <p className="mt-1 text-xs text-muted">
                      {[exp.rounds, formatDate(drive.drive_date)].filter(Boolean).join(" · ")}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </PageShell>
  );
}
