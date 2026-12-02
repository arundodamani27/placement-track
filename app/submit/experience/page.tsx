import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDate, one } from "@/lib/utils";
import ExperienceForm, { type DriveOption } from "./ExperienceForm";

type Props = {
  searchParams: Promise<{ drive?: string }>;
};

export default async function ShareExperiencePage({ searchParams }: Props) {
  const { drive: preselected } = await searchParams;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("drives")
    .select("id, role, drive_date, companies ( name )")
    .eq("status", "approved")
    .order("drive_date", { ascending: false, nullsFirst: false });

  if (error) console.error("Failed to load drives for experience form:", error.message);

  const drives: DriveOption[] = (data ?? [])
    .map((drive) => {
      const company = one(drive.companies)?.name ?? "Unknown company";
      const date = formatDate(drive.drive_date);
      return {
        id: drive.id,
        label: `${company} — ${drive.role}${date ? ` (${date})` : ""}`,
        company,
      };
    })
    .sort((a, b) => a.company.localeCompare(b.company));

  const initialDriveId = drives.some((d) => d.id === preselected) ? preselected! : "";

  return (
    <div className="min-h-screen bg-background px-5 py-12 sm:px-8 md:py-16">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/drives"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:text-primary-hover hover:underline"
        >
          <span aria-hidden="true">←</span>
          Back to drives
        </Link>

        <section className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Help your juniors
          </p>
          <h1 className="mt-3 font-(family-name:--font-display) text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Share your interview experience
          </h1>
          <p className="mt-4 text-sm leading-7 text-muted">
            Attended a campus drive? Tell juniors what each round was like and
            how you prepared. First-years often have no idea what placements
            involve — your write-up is the closest thing they&apos;ll get to
            sitting the test themselves.
          </p>

          {error ? (
            <p role="alert" className="mt-8 rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm text-danger">
              Unable to load drives right now. Please try again later.
            </p>
          ) : drives.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-border-strong p-6 text-sm leading-6 text-muted">
              No published drives yet. If the drive you attended is missing,{" "}
              <Link href="/submit/drive" className="font-semibold text-primary hover:underline">
                add the drive
              </Link>{" "}
              first. Once it&apos;s approved you can share your experience.
            </div>
          ) : (
            <ExperienceForm drives={drives} initialDriveId={initialDriveId} />
          )}
        </section>
      </div>
    </div>
  );
}
