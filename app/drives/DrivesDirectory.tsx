
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { getDrives } from "@/lib/queries/drives";

type Drive = Awaited<ReturnType<typeof getDrives>>[number];

type Props = {
  drives: Drive[];
};

function formatDate(date: string | null) {
  if (!date) return "Date not announced";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getCompanyName(drive: Drive) {
  const company = drive.companies;
  return company[0]?.name ?? "Unknown company";
}

function getDriveYear(date: string | null) {
  return date
    ? new Date(`${date}T00:00:00`).getFullYear().toString()
    : "Unknown";
}

export default function DrivesDirectory({ drives }: Props) {
  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  // Get all available placement years.
  const years = useMemo(() => {
    return Array.from(
      new Set(
        drives
          .filter((drive) => drive.drive_date)
          .map((drive) => getDriveYear(drive.drive_date)),
      ),
    ).sort((a, b) => Number(b) - Number(a));
  }, [drives]);

  // Apply search, year filtering and sorting.
  const filteredDrives = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    const result = drives.filter((drive) => {
      const companyName = getCompanyName(drive);

      const matchesSearch =
        drive.role.toLowerCase().includes(normalizedSearch) ||
        companyName.toLowerCase().includes(normalizedSearch);

      const matchesYear =
        selectedYear === "all" ||
        getDriveYear(drive.drive_date) === selectedYear;

      return matchesSearch && matchesYear;
    });

    return result.sort((a, b) => {
      const dateA = a.drive_date
        ? new Date(`${a.drive_date}T00:00:00`).getTime()
        : 0;

      const dateB = b.drive_date
        ? new Date(`${b.drive_date}T00:00:00`).getTime()
        : 0;

      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });
  }, [drives, search, selectedYear, sortOrder]);

  function clearFilters() {
    setSearch("");
    setSelectedYear("all");
    setSortOrder("newest");
  }

  const inputClasses =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-light hover:border-border-strong focus:border-primary focus:ring-4 focus:ring-primary/10";

  const labelClasses =
    "mb-2 block text-sm font-semibold text-foreground";

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">

        {/* Header */}
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Placement history
          </p>

          <h1 className="mt-3 font-(family-name:--font-display) text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Recruitment drives
          </h1>

          <p className="mt-4 text-base leading-7 text-muted">
            Explore previous campus recruitment drives at SJEC.
            Discover companies, job roles, packages, eligibility
            criteria and interview experiences shared by students.
          </p>
        </div>

        {/* Statistics */}
        <div className="mt-9 grid grid-cols-2 gap-4 sm:max-w-md">
          <div className="rounded-2xl border border-border bg-surface p-5 transition hover:border-primary/30">
            <p className="text-sm text-muted">
              Approved drives
            </p>

            <p className="mt-2 font-(family-name:--font-plex-mono) text-3xl font-semibold text-foreground">
              {drives.length}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 transition hover:border-primary/30">
            <p className="text-sm text-muted">
              Placement years
            </p>

            <p className="mt-2 font-(family-name:--font-plex-mono) text-3xl font-semibold text-foreground">
              {years.length}
            </p>
          </div>
        </div>

        {/* Search and filters */}
        <div className="mt-10 rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
          <div className="grid gap-5 md:grid-cols-[1fr_190px_190px]">

            {/* Search */}
            <div>
              <label
                htmlFor="drive-search"
                className={labelClasses}
              >
                Search drives
              </label>

              <div className="relative">
                <svg
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>

                <input
                  id="drive-search"
                  type="search"
                  placeholder="Search company or job role..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={`${inputClasses} pl-12`}
                />
              </div>
            </div>

            {/* Year filter */}
            <div>
              <label
                htmlFor="year-filter"
                className={labelClasses}
              >
                Placement year
              </label>

              <select
                id="year-filter"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className={inputClasses}
              >
                <option value="all">All years</option>

                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}

                <option value="Unknown">
                  Date not announced
                </option>
              </select>
            </div>

            {/* Sorting */}
            <div>
              <label
                htmlFor="sort-order"
                className={labelClasses}
              >
                Sort by
              </label>

              <select
                id="sort-order"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className={inputClasses}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
          </div>

          {/* Clear filters */}
          {(search || selectedYear !== "all" || sortOrder !== "newest") && (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-semibold text-primary transition hover:text-primary-hover hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* Results heading */}
        <div className="mt-9 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-foreground">
            Previous placement drives
          </h2>

          <p className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-muted">
            {filteredDrives.length}{" "}
            {filteredDrives.length === 1 ? "result" : "results"}
          </p>
        </div>

        {/* Empty state */}
        {filteredDrives.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-surface-secondary text-muted">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="size-7"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
            </div>

            <h3 className="mt-5 text-lg font-semibold text-foreground">
              No recruitment drives found
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-muted">
              Try changing your search or placement year filter.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 text-sm font-semibold text-primary transition hover:text-primary-hover hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          /* Drive cards */
          <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredDrives.map((drive) => {
              const companyName = getCompanyName(drive);

              return (
                <article
                  key={drive.id}
                  className="group flex flex-col rounded-2xl border border-border bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-card-hover"
                >
                  {/* Company and role */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-primary">
                        {companyName}
                      </p>

                      <h3 className="mt-2 text-xl font-bold tracking-tight text-foreground">
                        {drive.role}
                      </h3>
                    </div>

                    <span className="shrink-0 rounded-lg border border-primary/15 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                      {getDriveYear(drive.drive_date)}
                    </span>
                  </div>

                  {/* Drive information */}
                  <div className="mt-7 space-y-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-light">
                        Package
                      </p>

                      <p className="mt-1.5 text-sm font-semibold text-foreground">
                        {drive.package || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-light">
                        Eligibility
                      </p>

                      <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted">
                        {drive.eligibility || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-light">
                        Drive date
                      </p>

                      <p className="mt-1.5 text-sm text-muted">
                        {formatDate(drive.drive_date)}
                      </p>
                    </div>
                  </div>

                  {/* Details link */}
                  <div className="mt-auto border-t border-border pt-5 mt-7">
                    <Link
                      href={`/drives/${drive.id}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:gap-3 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    >
                      View drive details
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
