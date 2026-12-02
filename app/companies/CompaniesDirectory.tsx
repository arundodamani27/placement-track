"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, EmptyState, Icon } from "@/components/ui";
import { button, cardInteractive, input } from "@/components/ui/styles";

export type CompanyRow = {
  id: string;
  name: string;
  website: string | null;
  description: string | null;
  driveCount: number;
  latestYear: string | null;
};

type Sort = "name" | "drives" | "recent";

function hostname(website: string | null) {
  if (!website) return null;
  try {
    return new URL(website.startsWith("http") ? website : `https://${website}`).hostname.replace(/^www\./, "");
  } catch {
    return website;
  }
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

export default function CompaniesDirectory({
  companies,
  initialQuery,
}: {
  companies: CompanyRow[];
  initialQuery: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<Sort>("name");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? companies.filter((c) =>
          [c.name, c.description, c.website].some((v) => v?.toLowerCase().includes(q)),
        )
      : companies;
    return [...list].sort((a, b) => {
      if (sort === "drives") return b.driveCount - a.driveCount || a.name.localeCompare(b.name);
      if (sort === "recent") return (b.latestYear ?? "").localeCompare(a.latestYear ?? "") || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
  }, [companies, query, sort]);

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="company-search" className="sr-only">Search companies</label>
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-light">
            <Icon name="search" className="size-4" />
          </span>
          <input
            id="company-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search companies…"
            className={`${input} pl-10`}
          />
        </div>
        <label htmlFor="company-sort" className="sr-only">Sort</label>
        <select
          id="company-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className={`${input} sm:w-48`}
        >
          <option value="name">Name A–Z</option>
          <option value="drives">Most drives</option>
          <option value="recent">Most recent drive</option>
        </select>
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {visible.length} {visible.length === 1 ? "company" : "companies"}
        {query.trim() && ` matching “${query.trim()}”`}
      </p>

      {visible.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<Icon name="building" />}
            title={companies.length === 0 ? "No companies yet" : "No companies match your search"}
            action={
              query ? (
                <button type="button" onClick={() => setQuery("")} className={button("secondary")}>
                  Clear search
                </button>
              ) : (
                <Link href="/submit" className={button("primary")}>Suggest a company</Link>
              )
            }
          >
            {companies.length === 0
              ? "Companies appear here once a placement coordinator approves them."
              : "Check the spelling, or suggest the company if it's missing."}
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((c) => (
            <li key={c.id}>
              <Link href={`/companies/${c.id}`} className={`${cardInteractive} group flex h-full flex-col p-6`}>
                <div className="flex items-start gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft font-semibold text-primary">
                    {initials(c.name)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold text-foreground group-hover:text-primary">{c.name}</h2>
                    {hostname(c.website) && <p className="truncate text-xs text-muted">{hostname(c.website)}</p>}
                  </div>
                </div>
                <p className="mt-4 line-clamp-2 flex-1 text-sm leading-6 text-muted">
                  {c.description || "No description yet."}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={c.driveCount > 0 ? "primary" : "neutral"}>
                      {c.driveCount} {c.driveCount === 1 ? "drive" : "drives"}
                    </Badge>
                    {c.latestYear && <Badge>Last visited {c.latestYear}</Badge>}
                  </div>
                  <Icon name="arrow" className="size-4 text-primary transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
