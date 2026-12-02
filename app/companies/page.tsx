
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Company = {
  id: string;
  name: string;
  website: string | null;
  description: string | null;
  driveCount: number;
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getWebsiteLabel(website: string | null) {
  if (!website) return null;

  try {
    return new URL(
      website.startsWith("http") ? website : `https://${website}`,
    ).hostname.replace(/^www\./, "");
  } catch {
    return website;
  }
}

function CompanySkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-center gap-4">
        <div className="size-12 rounded-xl bg-surface-secondary" />

        <div className="flex-1 space-y-2">
          <div className="h-4 w-32 rounded bg-surface-secondary" />
          <div className="h-3 w-24 rounded bg-surface-secondary" />
        </div>
      </div>

      <div className="mt-7 h-3 w-full rounded bg-surface-secondary" />
      <div className="mt-2 h-3 w-2/3 rounded bg-surface-secondary" />
      <div className="mt-7 h-10 rounded-lg bg-surface-secondary" />
    </div>
  );
}

export default function CompaniesPage() {
  const [query, setQuery] = useState("");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadCompanies() {
      setLoading(true);
      setError("");

      try {
        const supabase = createClient();

        // Fetch approved companies.
        const {
          data: companyData,
          error: companyError,
        } = await supabase
          .from("companies")
          .select("id, name, website, description")
          .eq("status", "approved")
          .order("name");

        if (companyError) {
          console.error("COMPANY QUERY FAILED:", companyError);
          throw companyError;
        }

        // Fetch approved drives.
        const {
          data: driveData,
          error: driveError,
        } = await supabase
          .from("drives")
          .select("company_id")
          .eq("status", "approved");

        if (driveError) {
          console.error("DRIVE QUERY FAILED:", driveError);
          throw driveError;
        }

        // Calculate approved drive counts.
        const driveCounts: Record<string, number> = {};

        (driveData ?? []).forEach((drive) => {
          driveCounts[drive.company_id] =
            (driveCounts[drive.company_id] ?? 0) + 1;
        });

        const formattedCompanies: Company[] = (companyData ?? []).map(
          (company) => ({
            ...company,
            driveCount: driveCounts[company.id] ?? 0,
          }),
        );

        if (!cancelled) {
          setCompanies(formattedCompanies);
        }
      } catch (err) {
        console.error("Failed to load companies:", err);

        if (!cancelled) {
          setError(
            "We couldn't load the company directory. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCompanies();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Search companies by name or description.
  const normalizedQuery = query.trim().toLowerCase();

  const filteredCompanies = companies.filter((company) => {
    return (
      company.name.toLowerCase().includes(normalizedQuery) ||
      (company.description ?? "").toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <main className="min-h-screen bg-background">
      {/* Directory hero */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div className="pointer-events-none absolute -right-32 -top-40 size-[440px] rounded-full bg-primary/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-12 sm:px-8 md:pb-16 md:pt-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                <span className="size-2 rounded-full bg-primary" />
                Placement directory
              </div>

              <h1 className="mt-5 font-(family-name:--font-display) text-4xl font-medium tracking-tight text-foreground sm:text-5xl md:text-6xl">
                Discover your next
                <span className="block italic text-primary">
                  opportunity.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base">
                Explore companies that recruit on campus. Learn about
                recruitment drives, roles and opportunities shared by
                your campus community.
              </p>
            </div>

            <Link
              href="/submit"
              className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span aria-hidden="true">+</span>
              Suggest a company
            </Link>
          </div>

          {/* Search */}
          <div className="mt-10 max-w-3xl">
            <label
              htmlFor="company-search"
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              Find a company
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
                id="company-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by company name or description..."
                className="h-14 w-full rounded-xl border border-border bg-background pl-12 pr-12 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-light hover:border-border-strong focus:border-primary focus:ring-4 focus:ring-primary/10"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-surface-secondary hover:text-foreground"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Company results */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Company directory
            </h2>

            <p className="mt-1 text-sm text-muted">
              Explore organizations and their placement activity.
            </p>
          </div>

          {!loading && !error && (
            <div
              className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-muted"
              aria-live="polite"
            >
              <span className="size-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.35)]" />

              {filteredCompanies.length}{" "}
              {filteredCompanies.length === 1 ? "company" : "companies"} found
            </div>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <CompanySkeleton key={index} />
            ))}
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-red-500/20 bg-surface px-6 py-12 text-center"
          >
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="size-6"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v4M12 16h.01" />
              </svg>
            </div>

            <h3 className="mt-4 text-lg font-bold text-foreground">
              Something went wrong
            </h3>

            <p className="mt-2 text-sm text-muted">{error}</p>

            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Try again
            </button>
          </div>
        )}

        {/* Company cards */}
        {!loading && !error && filteredCompanies.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCompanies.map((company) => (
              <Link
                key={company.id}
                href={`/companies/${company.id}`}
                className="group flex min-h-[235px] flex-col rounded-2xl border border-border bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-(family-name:--font-display) text-xl font-semibold text-primary transition group-hover:bg-primary group-hover:text-white">
                    {getInitials(company.name)}
                  </div>

                  <span className="rounded-full border border-border bg-surface-secondary px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-muted">
                    Company
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-bold tracking-tight text-foreground transition group-hover:text-primary">
                  {company.name}
                </h3>

                <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted">
                  {company.description ||
                    "Explore company and recruitment information."}
                </p>

                <div className="mt-auto flex items-center justify-between border-t border-border pt-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="size-4"
                      aria-hidden="true"
                    >
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M16 3v4M8 3v4M3 10h18" />
                    </svg>

                    {company.driveCount}{" "}
                    {company.driveCount === 1 ? "drive" : "drives"}
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-primary transition group-hover:gap-2">
                    View details
                    <span aria-hidden="true">→</span>
                  </span>
                </div>

                {getWebsiteLabel(company.website) && (
                  <span className="sr-only">
                    Website: {getWebsiteLabel(company.website)}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredCompanies.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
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

            <h3 className="mt-5 text-lg font-bold text-foreground">
              {companies.length === 0
                ? "No companies available yet"
                : "No matching companies"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              {companies.length === 0
                ? "Approved companies will appear here when they are available."
                : "Try another search term or clear your search to see all companies."}
            </p>

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-5 text-sm font-bold text-primary hover:text-primary-hover"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {/* Contribution note */}
        {!loading && !error && (
          <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h3 className="font-bold text-foreground">
                Missing a company?
              </h3>

              <p className="mt-1 text-sm text-muted">
                Help grow the directory by suggesting a company.
              </p>
            </div>

            <Link
              href="/submit"
              className="inline-flex w-fit items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Suggest company
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
