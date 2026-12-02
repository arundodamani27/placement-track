import Link from "next/link";
import { notFound } from "next/navigation";
import ContactLinks from "@/components/ContactLinks";
import { Avatar, EmptyState, Icon, PageHeader, PageShell, SectionHeading } from "@/components/ui";
import { button, card } from "@/components/ui/styles";
import { batchLabel, getProfilesByIds, type Profile } from "@/lib/queries/profiles";
import { createClient } from "@/lib/supabase/server";
import { formatDate, one } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export default async function DriveDetailsPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: drive, error } = await supabase
    .from("drives")
    .select("id, role, package, eligibility, drive_date, selection_process, companies ( id, name, website )")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (error) {
    console.error("Failed to load drive:", error.message);
    throw new Error("Unable to load placement drive.");
  }
  if (!drive) notFound();

  const company = one(drive.companies);
  if (!company) notFound();

  const { data: experiences, error: experiencesError } = await supabase
    .from("experiences")
    .select("id, rounds, experience, tips, created_at, created_by")
    .eq("drive_id", drive.id)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (experiencesError) console.error("Failed to load experiences:", experiencesError.message);

  const authors = await getProfilesByIds(supabase, (experiences ?? []).map((e) => e.created_by));
  const shareHref = `/submit/experience?drive=${drive.id}`;

  // Split "Aptitude → Coding → HR" style processes into steps when possible.
  const process: string | null = drive.selection_process;
  const steps: string[] | undefined = process
    ?.split(/\s*(?:→|->|>|,|\n|;)\s*/)
    .map((s: string) => s.trim())
    .filter(Boolean);
  const showSteps = !!steps && steps.length >= 2 && steps.every((s) => s.length <= 60);

  return (
    <PageShell>
      <PageHeader
        back={{ href: `/companies/${company.id}`, label: company.name }}
        eyebrow={company.name}
        title={drive.role}
        actions={
          <Link href={shareHref} className={button("primary")}>
            <Icon name="pen" className="size-4" /> Share your experience
          </Link>
        }
      />

      {/* Key facts */}
      <dl className="mt-8 grid gap-3 sm:grid-cols-3">
        <Fact label="Package" value={drive.package || "Not specified"} />
        <Fact label="Drive date" value={formatDate(drive.drive_date) ?? "Not announced"} />
        <Fact
          label="Experiences"
          value={`${experiences?.length ?? 0} shared`}
        />
      </dl>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div className={`${card} p-6`}>
          <h2 className="text-sm font-semibold text-foreground">Eligibility</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-7 text-muted">
            {drive.eligibility || "Not specified."}
          </p>
        </div>
        <div className={`${card} p-6`}>
          <h2 className="text-sm font-semibold text-foreground">Selection process</h2>
          {showSteps ? (
            <ol className="mt-3 space-y-2.5">
              {steps!.map((step, i) => (
                <li key={`${step}-${i}`} className="flex items-center gap-3 text-sm text-foreground">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft font-mono text-xs text-primary">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-muted">
              {drive.selection_process || "Not announced."}
            </p>
          )}
        </div>
      </div>

      {/* Experiences */}
      <section className="mt-14">
        <SectionHeading
          title="Interview experiences"
          description="Written by students who sat this drive, reviewed by a placement coordinator."
        />

        {!experiences?.length ? (
          <div className="mt-6">
            <EmptyState
              icon={<Icon name="chat" />}
              title="No experiences shared yet"
              action={<Link href={shareHref} className={button("primary")}>Share yours</Link>}
            >
              If you sat this drive, be the first to share how it went. It helps juniors know
              what to prepare for.
            </EmptyState>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {experiences.map((item) => (
              <article key={item.id} className={`${card} overflow-hidden`}>
                <AuthorBar
                  author={item.created_by ? authors.get(item.created_by) : undefined}
                  date={formatDate(item.created_at)}
                />
                <div className="p-6">
                  {item.rounds && (
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">{item.rounds}</p>
                  )}
                  <p className="mt-3 whitespace-pre-line text-[15px] leading-8 text-foreground">{item.experience}</p>
                  {item.tips && (
                    <div className="mt-6 rounded-xl border-l-4 border-primary bg-primary-soft p-5">
                      <p className="text-sm font-semibold text-foreground">Preparation tips</p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-7 text-muted">{item.tips}</p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className={`${card} p-5`}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-semibold text-foreground">{value}</dd>
    </div>
  );
}

function AuthorBar({ author, date }: { author?: Profile; date: string | null }) {
  const name = author?.full_name?.trim();
  const meta = author ? [author.branch, batchLabel(author.graduation_year)].filter(Boolean).join(" · ") : "";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-secondary px-6 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={name || "SJEC student"} />
        <div className="min-w-0">
          {name && author ? (
            <Link href={`/seniors/${author.id}`} className="block truncate text-sm font-semibold text-foreground hover:text-primary">
              {name}
            </Link>
          ) : (
            <p className="text-sm font-semibold text-foreground">SJEC student</p>
          )}
          <p className="truncate text-xs text-muted">{[meta, date].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      {author?.open_to_help && <ContactLinks profile={author} />}
    </div>
  );
}
