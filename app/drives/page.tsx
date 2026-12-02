import Link from "next/link";
import { Icon, PageHeader, PageShell } from "@/components/ui";
import { button } from "@/components/ui/styles";
import { getDrives } from "@/lib/queries/drives";
import { createClient } from "@/lib/supabase/server";
import { one } from "@/lib/utils";
import DrivesDirectory, { type DriveRow } from "./DrivesDirectory";

export const metadata = { title: "Recruitment drives" };

type Props = { searchParams: Promise<{ q?: string }> };

export default async function DrivesPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const supabase = await createClient();

  const [drives, { data: experiences }] = await Promise.all([
    getDrives(),
    supabase.from("experiences").select("drive_id").eq("status", "approved"),
  ]);

  const counts = new Map<string, number>();
  for (const e of experiences ?? []) counts.set(e.drive_id, (counts.get(e.drive_id) ?? 0) + 1);

  const rows: DriveRow[] = drives.map((d) => ({
    id: d.id,
    role: d.role,
    package: d.package,
    eligibility: d.eligibility,
    drive_date: d.drive_date,
    company: one(d.companies)?.name ?? "Unknown company",
    experienceCount: counts.get(d.id) ?? 0,
  }));

  return (
    <PageShell width="wide">
      <PageHeader
        eyebrow="Placement history"
        title="Recruitment drives"
        description="Every campus drive logged at SJEC — role, package, eligibility, and how seniors found each round."
        actions={
          <Link href="/submit/drive" className={button("secondary")}>
            <Icon name="plus" className="size-4" /> Add a drive
          </Link>
        }
      />
      <div className="mt-8">
        <DrivesDirectory drives={rows} initialQuery={q} />
      </div>
    </PageShell>
  );
}
