import Link from "next/link";
import AdminHeader from "@/components/admin/AdminHeader";
import { PROFILE_COLUMNS, batchLabel, displayName, type Profile } from "@/lib/queries/profiles";
import { getAdminOrRedirect } from "@/lib/supabase/admin";

type Tally = { companies: number; drives: number; experiences: number; approved: number };

export default async function AdminStudentsPage() {
  const { supabase } = await getAdminOrRedirect();

  const [profilesRes, companiesRes, drivesRes, experiencesRes] = await Promise.all([
    supabase.from("profiles").select(PROFILE_COLUMNS).order("full_name"),
    supabase.from("companies").select("created_by, status"),
    supabase.from("drives").select("created_by, status"),
    supabase.from("experiences").select("created_by, status"),
  ]);

  if (profilesRes.error) {
    return (
      <section>
        <AdminHeader title="Students" description="Registered students and what they've contributed." />
        <p role="alert" className="mt-8 rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm text-danger">
          Profiles aren&apos;t set up yet. Run supabase/profiles.sql in the Supabase SQL Editor.
        </p>
      </section>
    );
  }

  // Count contributions per student in memory; fine at college scale.
  const tallies = new Map<string, Tally>();
  const add = (
    rows: { created_by: string | null; status: string }[] | null,
    key: "companies" | "drives" | "experiences",
  ) => {
    for (const row of rows ?? []) {
      if (!row.created_by) continue;
      const t = tallies.get(row.created_by) ?? { companies: 0, drives: 0, experiences: 0, approved: 0 };
      t[key] += 1;
      if (row.status === "approved") t.approved += 1;
      tallies.set(row.created_by, t);
    }
  };
  add(companiesRes.data, "companies");
  add(drivesRes.data, "drives");
  add(experiencesRes.data, "experiences");

  const profiles = (profilesRes.data ?? []) as Profile[];
  const empty: Tally = { companies: 0, drives: 0, experiences: 0, approved: 0 };
  const sorted = [...profiles].sort((a, b) => {
    const ta = tallies.get(a.id) ?? empty;
    const tb = tallies.get(b.id) ?? empty;
    return tb.approved - ta.approved || displayName(a).localeCompare(displayName(b));
  });
  const helpers = profiles.filter((p) => p.open_to_help).length;

  return (
    <section>
      <AdminHeader
        title="Students"
        description="Everyone who has registered, ordered by how many of their contributions were published."
      />

      <p className="mt-6 text-sm text-muted">
        {profiles.length} registered · {helpers} open to helping juniors
      </p>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border bg-surface-secondary text-xs uppercase tracking-wide text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Student</th>
              <th scope="col" className="px-4 py-3 font-semibold">Placed at</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Companies</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Drives</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Experiences</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Published</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sorted.map((p) => {
              const t = tallies.get(p.id) ?? empty;
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <Link href={`/seniors/${p.id}`} className="font-semibold text-foreground hover:text-primary">
                      {displayName(p)}
                    </Link>
                    <p className="text-xs text-muted">
                      {[p.branch, batchLabel(p.graduation_year)].filter(Boolean).join(" · ") || "Profile incomplete"}
                      {p.open_to_help && <span className="ml-2 font-semibold text-success">· open to help</span>}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted">{p.placed_company || "—"}</td>
                  <td className="px-4 py-3 text-right font-mono">{t.companies}</td>
                  <td className="px-4 py-3 text-right font-mono">{t.drives}</td>
                  <td className="px-4 py-3 text-right font-mono">{t.experiences}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-foreground">{t.approved}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
