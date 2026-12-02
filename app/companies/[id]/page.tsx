
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function CompanyPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  // Fetch the approved company and its approved placement drives.
  const { data: company, error } = await supabase
    .from("companies")
    .select(`
      id,
      name,
      website,
      description,
      drives (
        id,
        role,
        package,
        eligibility,
        drive_date,
        selection_process,
        status
      )
    `)
    .eq("id", id)
    .eq("status", "approved")
    .eq("drives.status", "approved")
    .maybeSingle();

  if (error) {
    console.error("Company query failed:", error.message);
    throw new Error("Unable to load company details.");
  }

  if (!company) {
    notFound();
  }

  const drives = company.drives ?? [];

  // Fetch approved experiences for these drives.
  const driveIds = drives.map((drive) => drive.id);
  let experienceCount = 0;

  if (driveIds.length > 0) {
    const { count, error: experienceError } = await supabase
      .from("experiences")
      .select("id", { count: "exact", head: true })
      .in("drive_id", driveIds)
      .eq("status", "approved");

    if (experienceError) {
      console.error(
        "Experience count query failed:",
        experienceError.message,
      );
    } else {
      experienceCount = count ?? 0;
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 md:py-20">
        {/* Back navigation */}
        <Link
          href="/companies"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <span aria-hidden="true">←</span>
          All companies
        </Link>

        {/* Company profile */}
        <div className="mt-10 border-b border-border pb-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Company profile
          </p>

          <h1 className="mt-3 font-(family-name:--font-display) text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
            {company.name}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-8 text-muted sm:text-lg">
            {company.description ||
              "Company information and recruitment opportunities."}
          </p>

          {company.website && (
            <a
              href={
                company.website.startsWith("http")
                  ? company.website
                  : `https://${company.website}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:text-primary-hover hover:underline"
            >
              Visit company website
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>

        {/* Company statistics */}
        <div className="grid gap-5 py-10 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 transition hover:border-primary/30">
            <p className="font-(family-name:--font-plex-mono) text-3xl font-medium text-foreground">
              {drives.length}
            </p>

            <p className="mt-2 text-sm text-muted">
              Approved {drives.length === 1 ? "drive" : "drives"} logged
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 transition hover:border-primary/30">
            <p className="font-(family-name:--font-plex-mono) text-3xl font-medium text-foreground">
              {experienceCount}
            </p>

            <p className="mt-2 text-sm text-muted">
              Approved interview experiences
            </p>
          </div>
        </div>

        {/* Placement drives */}
        <div className="border-t border-border pt-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Placement drives
            </h2>

            <p className="mt-2 text-sm text-muted">
              Explore the recruitment opportunities recorded for this company.
            </p>
          </div>

          {drives.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-10 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-surface-secondary text-muted">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="size-6"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18" />
                </svg>
              </div>

              <h3 className="mt-4 text-base font-semibold text-foreground">
                No placement drives yet
              </h3>

              <p className="mt-2 text-sm leading-6 text-muted">
                No approved placement drives are available for this company
                yet. Drives will appear here after admin approval.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {drives.map((drive) => (
                <Link
                  key={drive.id}
                  href={`/drives/${drive.id}`}
                  className="group rounded-2xl border border-border bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold tracking-tight text-foreground transition group-hover:text-primary">
                      {drive.role}
                    </h3>

                    <span className="shrink-0 rounded-full border border-border bg-surface-secondary px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-muted">
                      Approved
                    </span>
                  </div>

                  <div className="mt-5 space-y-4 text-sm">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-light">
                        Package
                      </p>
                      <p className="mt-1 font-medium text-foreground">
                        {drive.package || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-light">
                        Drive date
                      </p>
                      <p className="mt-1 font-medium text-foreground">
                        {drive.drive_date
                          ? new Date(
                              `${drive.drive_date}T00:00:00`,
                            ).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "Not announced"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-light">
                        Eligibility
                      </p>
                      <p className="mt-1 leading-6 text-muted">
                        {drive.eligibility || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
                    <span className="text-sm font-semibold text-primary transition group-hover:text-primary-hover">
                      View drive details
                    </span>

                    <span
                      className="text-primary transition group-hover:translate-x-1"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
