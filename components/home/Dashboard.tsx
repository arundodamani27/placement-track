import Link from "next/link";
import ContactLinks from "@/components/ContactLinks";
import { Avatar, Badge, EmptyState, Icon, PageShell, SectionHeading, Stat } from "@/components/ui";
import { button, card, cardInteractive, input, textLink } from "@/components/ui/styles";
import {
  PROFILE_COLUMNS,
  batchLabel,
  displayName,
  getProfilesByIds,
  type Profile,
} from "@/lib/queries/profiles";
import { createClient } from "@/lib/supabase/server";
import { formatDate, one } from "@/lib/utils";

export default async function Dashboard({ userId, metaName }: { userId: string; metaName: string }) {
  const supabase = await createClient();

  const count = (table: string) =>
    supabase.from(table).select("id", { count: "exact", head: true }).eq("status", "approved");

  const [companies, drives, experiencesCount, recentDrives, recentExperiences, seniors, me] =
    await Promise.all([
      count("companies"),
      count("drives"),
      count("experiences"),
      supabase
        .from("drives")
        .select("id, role, package, drive_date, companies ( name )")
        .eq("status", "approved")
        .order("drive_date", { ascending: false, nullsFirst: false })
        .limit(5),
      supabase
        .from("experiences")
        .select("id, rounds, experience, created_at, created_by, drives ( id, role, companies ( name ) )")
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(4),
      supabase
        .from("profiles")
        .select(PROFILE_COLUMNS)
        .eq("open_to_help", true)
        .neq("id", userId)
        .limit(4),
      supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", userId).maybeSingle(),
    ]);

  const profile = me.data as Profile | null;
  const firstName = (profile?.full_name || metaName).trim().split(" ")[0];
  const profileIncomplete = !profile?.branch || !profile?.graduation_year;

  const experiences = recentExperiences.data ?? [];
  const authors = await getProfilesByIds(supabase, experiences.map((e) => e.created_by));
  const seniorList = (seniors.data ?? []) as Profile[];

  return (
    <PageShell width="wide">
      {/* Greeting + search */}
      <section className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-muted">Welcome back{firstName ? "," : ""}</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {firstName ? `Hi ${firstName}.` : "Hi there."} What are you preparing for?
          </h1>
        </div>
        <form action="/drives" className="relative w-full lg:max-w-sm">
          <label htmlFor="dashboard-search" className="sr-only">Search drives</label>
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-light">
            <Icon name="search" className="size-4" />
          </span>
          <input
            id="dashboard-search"
            name="q"
            placeholder="Search a company or role…"
            className={`${input} pl-10`}
          />
        </form>
      </section>

      {profileIncomplete && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-primary/20 bg-primary-soft p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-foreground">
            <span className="font-semibold">Finish your profile</span>
            <span className="text-muted"> — add your branch and year so juniors and seniors know who you are.</span>
          </p>
          <Link href="/profile" className={button("primary", "sm")}>Complete profile</Link>
        </div>
      )}

      {/* Start here + stats */}
      <section className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className={`${card} relative overflow-hidden p-6 sm:p-8`}>
          <div aria-hidden="true" className="absolute -right-16 -top-16 size-56 rounded-full bg-primary/10 blur-2xl" />
          <Badge tone="primary">New to placements?</Badge>
          <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight text-foreground">
            Start with Placement 101
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-7 text-muted">
            What campus placements are, when they happen, the rounds you&apos;ll face,
            and what to work on in each year of college — explained in ten minutes.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/guide" className={button("primary")}>
              Read the guide <Icon name="arrow" className="size-4" />
            </Link>
            <Link href="/drives" className={button("secondary")}>Browse past drives</Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1 lg:gap-4">
          <Link href="/companies" className="block"><Stat value={companies.count ?? 0} label="Companies" /></Link>
          <Link href="/drives" className="block"><Stat value={drives.count ?? 0} label="Drives logged" /></Link>
          <Stat value={experiencesCount.count ?? 0} label="Experiences" />
        </div>
      </section>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        {/* Latest experiences */}
        <section>
          <SectionHeading
            title="Latest interview experiences"
            description="Straight from seniors who sat the drive."
            action={<Link href="/drives" className={`text-sm ${textLink}`}>All drives →</Link>}
          />
          {experiences.length === 0 ? (
            <div className="mt-5">
              <EmptyState icon={<Icon name="chat" />} title="No experiences yet">
                Seniors — you can be the first to share how a drive went.
              </EmptyState>
            </div>
          ) : (
            <ul className="mt-5 space-y-4">
              {experiences.map((exp) => {
                const drive = one(exp.drives);
                const company = one(drive?.companies)?.name ?? "Unknown company";
                const author = exp.created_by ? authors.get(exp.created_by) : undefined;
                return (
                  <li key={exp.id}>
                    <Link href={drive ? `/drives/${drive.id}` : "/drives"} className={`${cardInteractive} block p-5`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-primary">{company}</p>
                          <p className="mt-1 font-semibold text-foreground">{drive?.role ?? "Drive"}</p>
                        </div>
                        <span className="shrink-0 text-xs text-muted">{formatDate(exp.created_at)}</span>
                      </div>
                      {exp.rounds && <p className="mt-2 text-xs text-muted">{exp.rounds}</p>}
                      <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted">{exp.experience}</p>
                      {author?.full_name && (
                        <p className="mt-4 flex items-center gap-2 text-xs text-muted">
                          <Avatar name={author.full_name} size="sm" />
                          <span>
                            <span className="font-semibold text-foreground">{author.full_name}</span>
                            {author.graduation_year && ` · ${batchLabel(author.graduation_year)}`}
                          </span>
                        </p>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-12">
          {/* Recent drives */}
          <section>
            <SectionHeading
              title="Recent drives"
              action={<Link href="/drives" className={`text-sm ${textLink}`}>View all →</Link>}
            />
            {(recentDrives.data ?? []).length === 0 ? (
              <p className="mt-4 text-sm text-muted">No drives published yet.</p>
            ) : (
              <ul className={`${card} mt-5 divide-y divide-border`}>
                {(recentDrives.data ?? []).map((d) => (
                  <li key={d.id}>
                    <Link href={`/drives/${d.id}`} className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-surface-secondary">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {one(d.companies)?.name ?? "Company"}
                        </p>
                        <p className="truncate text-xs text-muted">{d.role}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        {d.package && <p className="text-xs font-semibold text-foreground">{d.package}</p>}
                        <p className="text-xs text-muted">{formatDate(d.drive_date) ?? "Date TBA"}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Seniors */}
          <section>
            <SectionHeading
              title="Seniors open to help"
              action={<Link href="/seniors" className={`text-sm ${textLink}`}>Directory →</Link>}
            />
            {seniorList.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-muted">
                No one has listed themselves yet. Placed already?{" "}
                <Link href="/profile" className={textLink}>Offer to help</Link>.
              </p>
            ) : (
              <ul className="mt-5 space-y-3">
                {seniorList.map((s) => (
                  <li key={s.id} className={`${card} flex items-center justify-between gap-3 p-4`}>
                    <Link href={`/seniors/${s.id}`} className="flex min-w-0 items-center gap-3">
                      <Avatar name={s.full_name} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-foreground">{displayName(s)}</span>
                        <span className="block truncate text-xs text-muted">
                          {s.placed_company ? `Placed at ${s.placed_company}` : batchLabel(s.graduation_year) ?? s.branch ?? "SJEC"}
                        </span>
                      </span>
                    </Link>
                    <ContactLinks profile={s} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Contribute */}
          <section className="rounded-2xl border border-border bg-surface-secondary p-6">
            <h2 className="font-semibold text-foreground">Sat a drive recently?</h2>
            <p className="mt-1.5 text-sm leading-6 text-muted">
              Ten minutes of your time can save a junior weeks of guessing.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/submit/experience" className={button("primary", "sm")}>Share experience</Link>
              <Link href="/submit/drive" className={button("secondary", "sm")}>Add a drive</Link>
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
