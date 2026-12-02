import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, EmptyState, Icon, PageHeader, PageShell, SectionHeading, Stat } from "@/components/ui";
import { button, cardInteractive } from "@/components/ui/styles";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export default async function CompanyPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: company, error } = await supabase
    .from("companies")
    .select("id, name, website, description, drives ( id, role, package, eligibility, drive_date, status )")
    .eq("id", id)
    .eq("status", "approved")
    .eq("drives.status", "approved")
    .maybeSingle();

  if (error) {
    console.error("Company query failed:", error.message);
    throw new Error("Unable to load company details.");
  }
  if (!company) notFound();

  const drives = [...(company.drives ?? [])].sort((a, b) =>
    (b.drive_date ?? "").localeCompare(a.drive_date ?? ""),
  );

  // Approved experiences per drive.
  const perDrive = new Map<string, number>();
  if (drives.length > 0) {
    const { data } = await supabase
      .from("experiences")
      .select("drive_id")
      .in("drive_id", drives.map((d) => d.id))
      .eq("status", "approved");
    for (const row of data ?? []) perDrive.set(row.drive_id, (perDrive.get(row.drive_id) ?? 0) + 1);
  }
  const experienceCount = [...perDrive.values()].reduce((a, b) => a + b, 0);
  const years = new Set(drives.map((d) => d.drive_date?.slice(0, 4)).filter(Boolean));

  const website = company.website
    ? company.website.startsWith("http") ? company.website : `https://${company.website}`
    : null;

  return (
    <PageShell>
      <PageHeader
        back={{ href: "/companies", label: "All companies" }}
        eyebrow="Company"
        title={company.name}
        description={company.description || "Recruitment history at SJEC."}
        actions={
          <>
            {website && (
              <a href={website} target="_blank" rel="noopener noreferrer" className={button("secondary")}>
                Website ↗
              </a>
            )}
            <Link href="/submit/drive" className={button("primary")}>
              <Icon name="plus" className="size-4" /> Add a drive
            </Link>
          </>
        }
      />

      <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-5">
        <Stat value={drives.length} label={drives.length === 1 ? "Drive" : "Drives"} />
        <Stat value={experienceCount} label="Experiences" />
        <Stat value={years.size} label={years.size === 1 ? "Year visited" : "Years visited"} />
      </div>

      <section className="mt-12">
        <SectionHeading title="Placement drives" description="Newest first. Open a drive to read seniors' experiences." />
        {drives.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              icon={<Icon name="calendar" />}
              title="No drives logged yet"
              action={<Link href="/submit/drive" className={button("primary")}>Add the first drive</Link>}
            >
              If {company.name} has visited campus, add the drive so juniors can see it.
            </EmptyState>
          </div>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {drives.map((drive) => {
              const count = perDrive.get(drive.id) ?? 0;
              return (
                <li key={drive.id}>
                  <Link href={`/drives/${drive.id}`} className={`${cardInteractive} group flex h-full flex-col p-6`}>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-semibold text-foreground group-hover:text-primary">{drive.role}</h3>
                      <Badge tone={count > 0 ? "success" : "neutral"}>
                        {count} {count === 1 ? "experience" : "experiences"}
                      </Badge>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <dt className="text-xs text-muted">Package</dt>
                        <dd className="mt-0.5 font-semibold text-foreground">{drive.package || "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">Date</dt>
                        <dd className="mt-0.5 font-semibold text-foreground">{formatDate(drive.drive_date) ?? "TBA"}</dd>
                      </div>
                    </dl>
                    {drive.eligibility && (
                      <p className="mt-4 line-clamp-2 flex-1 text-sm leading-6 text-muted">{drive.eligibility}</p>
                    )}
                    <span className="mt-5 inline-flex items-center gap-1.5 border-t border-border pt-4 text-sm font-semibold text-primary">
                      View drive <Icon name="arrow" className="size-4 transition group-hover:translate-x-0.5" />
                    </span>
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
