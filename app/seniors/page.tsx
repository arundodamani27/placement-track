import Link from "next/link";
import ContactLinks from "@/components/ContactLinks";
import { Alert, Avatar, Badge, EmptyState, Icon, PageHeader, PageShell } from "@/components/ui";
import { button, card, input } from "@/components/ui/styles";
import { BRANCHES } from "@/lib/constants";
import { PROFILE_COLUMNS, batchLabel, displayName, type Profile } from "@/lib/queries/profiles";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Seniors directory" };

type Props = {
  searchParams: Promise<{ q?: string; branch?: string; all?: string }>;
};

export default async function SeniorsPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const branch = (BRANCHES as readonly string[]).includes(params.branch ?? "") ? params.branch! : "";
  const showAll = params.all === "1";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .neq("full_name", "")
    .order("graduation_year", { ascending: true, nullsFirst: false })
    .order("full_name")
    .limit(200);

  if (!showAll) query = query.eq("open_to_help", true);
  if (branch) query = query.eq("branch", branch);
  if (q) {
    // Strip characters that have meaning in PostgREST filter syntax.
    const safe = q.replace(/[,()*%\\]/g, " ");
    query = query.or(`full_name.ilike.%${safe}%,placed_company.ilike.%${safe}%,bio.ilike.%${safe}%`);
  }

  const { data, error } = await query;
  if (error) console.error("Seniors query failed:", error.message);
  const profiles = (data ?? []) as Profile[];

  const inputClasses = input;

  return (
    <PageShell width="wide">
      <PageHeader
        eyebrow="Seniors directory"
        title="Ask someone who's been there"
        description="These seniors have offered to answer questions about placements: how they prepared, what a company's rounds were like, what they'd do differently. Be specific and polite when you reach out."
        actions={<Link href="/profile" className={button("secondary")}>Edit my profile</Link>}
      />

      <form className="mt-8 grid gap-3 sm:grid-cols-[1fr_260px_auto_auto] sm:items-center">
        <label className="sr-only" htmlFor="q">Search</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search name, company or skill…" className={inputClasses} />
        <label className="sr-only" htmlFor="branch">Branch</label>
        <select id="branch" name="branch" defaultValue={branch} className={inputClasses}>
          <option value="">All branches</option>
          {BRANCHES.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" name="all" value="1" defaultChecked={showAll} className="size-4" />
          Include everyone
        </label>
        <button type="submit" className={button("primary")}>
          Filter
        </button>
      </form>

      {error ? (
        <div className="mt-8"><Alert>The seniors directory isn&apos;t available yet. An admin needs to run supabase/profiles.sql.</Alert></div>
      ) : profiles.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Icon name="users" />}
            title={q || branch ? "No one matches those filters" : "No seniors have listed themselves yet"}
            action={<Link href="/profile" className={button("primary")}>Add yourself</Link>}
          >
            Been through placements? Turn on “open to help” in your profile.
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((p) => (
            <li key={p.id} className={`${card} flex flex-col p-6`}>
              <div className="flex items-start gap-3">
                <Avatar name={p.full_name} />
                <div className="min-w-0">
                  <Link href={`/seniors/${p.id}`} className="font-semibold text-foreground hover:text-primary">
                    {displayName(p)}
                    {p.id === user?.id && <span className="ml-2 text-xs font-normal text-muted">(you)</span>}
                  </Link>
                  <p className="text-xs text-muted">
                    {[p.branch, batchLabel(p.graduation_year)].filter(Boolean).join(" · ") || "SJEC"}
                  </p>
                </div>
              </div>

              {p.placed_company && (
                <div className="mt-4"><Badge tone="success">Placed at {p.placed_company}</Badge></div>
              )}
              {p.bio && <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{p.bio}</p>}

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                <ContactLinks profile={p} />
                <Link href={`/seniors/${p.id}`} className="text-xs font-semibold text-primary hover:underline">
                  View profile →
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
