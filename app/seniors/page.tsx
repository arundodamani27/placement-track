import Link from "next/link";
import ContactLinks from "@/components/ContactLinks";
import { BRANCHES } from "@/lib/constants";
import { PROFILE_COLUMNS, batchLabel, displayName, type Profile } from "@/lib/queries/profiles";
import { createClient } from "@/lib/supabase/server";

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

  const inputClasses =
    "w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/10";

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 md:py-16">
      <header className="flex flex-col gap-6 border-b border-border pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">Seniors directory</p>
          <h1 className="mt-3 font-(family-name:--font-display) text-4xl font-semibold tracking-tight text-foreground">
            Ask someone who&apos;s been there
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
            These seniors have offered to answer questions about placements:
            how they prepared, what a company&apos;s rounds were like, what
            they&apos;d do differently. Be specific and polite when you reach out.
          </p>
        </div>
        <Link
          href="/profile"
          className="w-fit shrink-0 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
        >
          Edit my profile
        </Link>
      </header>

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
          <input type="checkbox" name="all" value="1" defaultChecked={showAll} className="size-4 accent-[var(--primary)]" />
          Include everyone
        </label>
        <button type="submit" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
          Filter
        </button>
      </form>

      {error ? (
        <p role="alert" className="mt-8 rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm text-danger">
          The seniors directory isn&apos;t available yet. An admin needs to run supabase/profiles.sql.
        </p>
      ) : profiles.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-12 text-center text-sm leading-6 text-muted">
          {q || branch ? "No one matches those filters." : "No seniors have listed themselves yet."}{" "}
          Been through placements?{" "}
          <Link href="/profile" className="font-semibold text-primary hover:underline">
            Add yourself
          </Link>
          .
        </div>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((p) => (
            <li key={p.id} className="flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-card">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {initials(p.full_name)}
                </span>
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
                <p className="mt-4 text-sm">
                  <span className="text-muted">Placed at </span>
                  <span className="font-semibold text-foreground">{p.placed_company}</span>
                </p>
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
    </div>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? "S").toUpperCase() + (parts[1]?.[0] ?? "").toUpperCase();
}
