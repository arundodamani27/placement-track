import Link from "next/link";
import { Alert, Icon, PageHeader, PageShell } from "@/components/ui";
import { button } from "@/components/ui/styles";
import { createClient } from "@/lib/supabase/server";
import CompaniesDirectory, { type CompanyRow } from "./CompaniesDirectory";

export const metadata = { title: "Companies" };

type Props = { searchParams: Promise<{ q?: string }> };

export default async function CompaniesPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const supabase = await createClient();

  const [companiesRes, drivesRes] = await Promise.all([
    supabase.from("companies").select("id, name, website, description").eq("status", "approved").order("name"),
    supabase.from("drives").select("company_id, drive_date").eq("status", "approved"),
  ]);

  if (companiesRes.error) console.error("Companies query failed:", companiesRes.error.message);

  // Drive count and most recent drive year per company.
  const stats = new Map<string, { count: number; latest: string | null }>();
  for (const d of drivesRes.data ?? []) {
    const s = stats.get(d.company_id) ?? { count: 0, latest: null };
    s.count += 1;
    if (d.drive_date && (!s.latest || d.drive_date > s.latest)) s.latest = d.drive_date;
    stats.set(d.company_id, s);
  }

  const companies: CompanyRow[] = (companiesRes.data ?? []).map((c) => ({
    ...c,
    driveCount: stats.get(c.id)?.count ?? 0,
    latestYear: stats.get(c.id)?.latest?.slice(0, 4) ?? null,
  }));

  return (
    <PageShell width="wide">
      <PageHeader
        eyebrow="Company directory"
        title="Companies that recruit at SJEC"
        description="Every company that has held a campus drive, with links to each drive and the experiences seniors shared."
        actions={
          <Link href="/submit" className={button("secondary")}>
            <Icon name="plus" className="size-4" /> Suggest a company
          </Link>
        }
      />
      <div className="mt-8">
        {companiesRes.error ? (
          <Alert>We couldn&apos;t load the company directory. Please refresh the page.</Alert>
        ) : (
          <CompaniesDirectory companies={companies} initialQuery={q} />
        )}
      </div>
    </PageShell>
  );
}
