import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDate, one } from "@/lib/utils";
import { Alert, EmptyState, Icon, PageHeader, PageShell } from "@/components/ui";
import { button, card } from "@/components/ui/styles";
import ExperienceForm, { type DriveOption } from "./ExperienceForm";

export const metadata = { title: "Share your experience" };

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
    <PageShell width="narrow">
      <PageHeader
        back={{ href: "/drives", label: "Drives" }}
        eyebrow="Help your juniors"
        title="Share your interview experience"
        description="Tell juniors what each round was like and how you prepared. For a first-year, your write-up is the closest thing to sitting the test themselves."
      />

      <div className="mt-8">
          {error ? (
            <Alert>Unable to load drives right now. Please try again later.</Alert>
          ) : drives.length === 0 ? (
            <EmptyState icon={<Icon name="calendar" />} title="No published drives yet" action={<Link href="/submit/drive" className={button("primary")}>Add the drive</Link>}>
              If the drive you attended is missing, add it first. Once it&apos;s approved you can share your experience.
            </EmptyState>
          ) : (
            <div className={`${card} p-6 sm:p-8`}>
              <ExperienceForm drives={drives} initialDriveId={initialDriveId} />
            </div>
          )}
      </div>
    </PageShell>
  );
}
