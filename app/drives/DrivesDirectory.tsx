"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, EmptyState, Icon } from "@/components/ui";
import { button, cardInteractive, input } from "@/components/ui/styles";
import { formatDate } from "@/lib/utils";

export type DriveRow = {
  id: string;
  role: string;
  package: string | null;
  eligibility: string | null;
  drive_date: string | null;
  company: string;
  experienceCount: number;
};

export default function DrivesDirectory({
  drives,
  initialQuery,
}: {
  drives: DriveRow[];
  initialQuery: string;
}) {
  const [search, setSearch] = useState(initialQuery);
  const [year, setYear] = useState("all");
  const [onlyWithExperiences, setOnlyWithExperiences] = useState(false);
  const [sort, setSort] = useState<"newest" | "oldest">("newest");

  const years = useMemo(
    () =>
      [...new Set(drives.map((d) => d.drive_date?.slice(0, 4)).filter((y): y is string => !!y))].sort(
        (a, b) => b.localeCompare(a),
      ),
    [drives],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return drives
      .filter((d) => !q || d.role.toLowerCase().includes(q) || d.company.toLowerCase().includes(q))
      .filter((d) => year === "all" || (d.drive_date?.slice(0, 4) ?? "unknown") === year)
      .filter((d) => !onlyWithExperiences || d.experienceCount > 0)
      .sort((a, b) => {
        const cmp = (a.drive_date ?? "").localeCompare(b.drive_date ?? "");
        return sort === "newest" ? -cmp : cmp;
      });
  }, [drives, search, year, onlyWithExperiences, sort]);

  const filtered = search || year !== "all" || onlyWithExperiences;
  const reset = () => {
    setSearch("");
    setYear("all");
    setOnlyWithExperiences(false);
  };

  return (
    <>
      <div className="grid gap-3 md:grid-cols-[1fr_160px_160px]">
        <div className="relative">
          <label htmlFor="drive-search" className="sr-only">Search drives</label>
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-light">
            <Icon name="search" className="size-4" />
          </span>
          <input
            id="drive-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company or role…"
            className={`${input} pl-10`}
          />
        </div>
        <label htmlFor="drive-year" className="sr-only">Year</label>
        <select id="drive-year" value={year} onChange={(e) => setYear(e.target.value)} className={input}>
          <option value="all">All years</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
          <option value="unknown">Date not set</option>
        </select>
        <label htmlFor="drive-sort" className="sr-only">Sort</label>
        <select id="drive-sort" value={sort} onChange={(e) => setSort(e.target.value as "newest" | "oldest")} className={input}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={onlyWithExperiences}
            onChange={(e) => setOnlyWithExperiences(e.target.checked)}
            className="size-4"
          />
          Only drives with experiences
        </label>
        <p className="text-sm text-muted" aria-live="polite">
          {visible.length} {visible.length === 1 ? "drive" : "drives"}
          {filtered && (
            <button type="button" onClick={reset} className="ml-3 font-semibold text-primary hover:underline">
              Reset
            </button>
          )}
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<Icon name="calendar" />}
            title={drives.length === 0 ? "No drives logged yet" : "No drives match these filters"}
            action={
              filtered ? (
                <button type="button" onClick={reset} className={button("secondary")}>Clear filters</button>
              ) : (
                <Link href="/submit/drive" className={button("primary")}>Add a drive</Link>
              )
            }
          >
            {drives.length === 0
              ? "Drives appear here once a placement coordinator approves them."
              : "Try a different company name or year."}
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((d) => (
            <li key={d.id}>
              <Link href={`/drives/${d.id}`} className={`${cardInteractive} group flex h-full flex-col p-6`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold uppercase tracking-wide text-primary">{d.company}</p>
                    <h2 className="mt-1.5 text-lg font-semibold leading-snug text-foreground group-hover:text-primary">
                      {d.role}
                    </h2>
                  </div>
                  <span className="shrink-0 rounded-lg bg-surface-secondary px-2.5 py-1 font-mono text-xs text-muted">
                    {d.drive_date?.slice(0, 4) ?? "—"}
                  </span>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs text-muted">Package</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">{d.package || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Date</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">{formatDate(d.drive_date) ?? "TBA"}</dd>
                  </div>
                </dl>
                {d.eligibility && (
                  <p className="mt-4 line-clamp-2 text-sm leading-6 text-muted">{d.eligibility}</p>
                )}

                <div className="mt-auto pt-5">
                  <div className="flex items-center justify-between border-t border-border pt-4">
                    <Badge tone={d.experienceCount > 0 ? "success" : "neutral"}>
                      {d.experienceCount > 0
                        ? `${d.experienceCount} ${d.experienceCount === 1 ? "experience" : "experiences"}`
                        : "No experiences yet"}
                    </Badge>
                    <Icon name="arrow" className="size-4 text-primary transition group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
