
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";

import LogoutButton from "@/components/LogoutButton";
import ThemeToggle from "@/components/ThemeToggle";
import { createClient } from "@/lib/supabase/server";

import "./globals.css";

export const metadata: Metadata = {
  title: "PlacementTrack — Your campus placement companion",
  description:
    "An exclusive placement knowledge platform for SJEC students.",
};

const studentNavigation = [
  { label: "Dashboard", href: "/" },
  { label: "Companies", href: "/companies" },
  { label: "Recruitment Drives", href: "/drives" },
  { label: "Seniors", href: "/seniors" },
];

const contributeNavigation = [
  { label: "Share your experience", href: "/submit/experience" },
  { label: "Add a drive", href: "/submit/drive" },
  { label: "Suggest a company", href: "/submit" },
];

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Get the currently authenticated Supabase user.
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Only verified SJEC email accounts get student navigation.
  const isVerifiedStudent =
    !!user &&
    !!user.email_confirmed_at &&
    user.email?.toLowerCase().endsWith("@sjec.ac.in");

  // Admins / placement coordinators also get a link to the review queue.
  let isAdmin = false;
  if (isVerifiedStudent) {
    const { data } = await supabase.rpc("is_admin");
    isAdmin = data === true;
  }

  const navigation = isAdmin
    ? [...studentNavigation, { label: "Admin", href: "/admin" }]
    : studentNavigation;

  // Read the saved theme preference from the browser cookie.
  const cookieStore = await cookies();

  const theme =
    cookieStore.get("placementtrack-theme")?.value === "dark"
      ? "dark"
      : "light";

  return (
    <html lang="en" suppressHydrationWarning className={theme}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {/* Accessibility: skip directly to page content */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-white"
        >
          Skip to main content
        </a>

        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-border bg-surface/85 backdrop-blur-xl">
          <nav
            className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8"
            aria-label="Primary navigation"
          >
            {/* Brand */}
            <Link
              href="/"
              className="group flex items-center gap-3 rounded-lg"
              aria-label="PlacementTrack home"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-bold tracking-tight text-white shadow-sm transition group-hover:bg-primary-hover">
                PT
              </span>

              <span className="font-(family-name:--font-display) text-xl font-semibold tracking-tight text-foreground">
                PlacementTrack
              </span>
            </Link>

            {/* Desktop navigation */}
            <div className="hidden items-center gap-7 xl:flex">
              {isVerifiedStudent &&
                navigation.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-sm font-semibold text-muted transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                ))}

              {isVerifiedStudent && (
                <details className="group/contribute relative">
                  <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-semibold text-muted transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
                    Contribute
                    <span aria-hidden="true" className="text-xs transition group-open/contribute:rotate-180">▾</span>
                  </summary>
                  <div className="absolute left-1/2 top-9 w-56 -translate-x-1/2 rounded-xl border border-border bg-surface p-2 shadow-xl">
                    {contributeNavigation.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-secondary hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </details>
              )}
            </div>

            {/* Desktop account actions */}
            <div className="hidden items-center gap-3 xl:flex">
              <ThemeToggle />

              {isVerifiedStudent ? (
                <div className="flex items-center gap-3">
                  <Link
                    href="/profile"
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-muted transition hover:bg-surface-secondary hover:text-primary"
                  >
                    My profile
                  </Link>
                  <LogoutButton />
                </div>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-lg px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-secondary"
                  >
                    Sign in
                  </Link>

                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
                  >
                    Get started →
                  </Link>
                </>
              )}
            </div>

            {/* Mobile navigation */}
            <details className="group relative xl:hidden">
              <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-lg border border-border bg-surface text-foreground [&::-webkit-details-marker]:hidden">
                <svg
                  className="size-5 group-open:hidden"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>

                <svg
                  className="hidden size-5 group-open:block"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </summary>

              <div className="absolute right-0 top-14 w-[min(88vw,320px)] rounded-2xl border border-border bg-surface p-3 shadow-xl">
                <div className="flex justify-end border-b border-border p-3">
                  <ThemeToggle />
                </div>

                {isVerifiedStudent ? (
                  <>
                    {navigation.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="block rounded-lg px-3 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-secondary hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}

                    <p className="mt-2 border-t border-border px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-muted">
                      Contribute
                    </p>
                    {contributeNavigation.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="block rounded-lg px-3 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-secondary hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}

                    <div className="mt-2 border-t border-border pt-3">
                      <Link
                        href="/profile"
                        className="mb-2 block rounded-lg px-3 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-secondary hover:text-primary"
                      >
                        My profile
                      </Link>
                      <LogoutButton />
                    </div>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="block rounded-lg px-3 py-3 text-sm font-semibold text-foreground hover:bg-surface-secondary"
                    >
                      Sign in
                    </Link>

                    <Link
                      href="/register"
                      className="mt-1 block rounded-lg bg-primary px-3 py-3 text-center text-sm font-semibold text-white hover:bg-primary-hover"
                    >
                      Get started →
                    </Link>
                  </>
                )}
              </div>
            </details>
          </nav>
        </header>

        {/* Main page content */}
        <main id="main-content" className="min-h-[60vh]">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {/* Brand information */}
              <div className="lg:col-span-2">
                <Link href="/" className="inline-flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white">
                    PT
                  </span>

                  <span className="font-(family-name:--font-display) text-xl font-semibold text-foreground">
                    PlacementTrack
                  </span>
                </Link>

                <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
                  A dedicated placement knowledge platform for SJEC students.
                  Explore historical recruitment drives and learn from
                  real student interview experiences.
                </p>

                <p className="mt-5 font-(family-name:--font-plex-mono) text-xs text-muted-light">
                  BUILT FOR THE SJEC COMMUNITY
                </p>
              </div>

              {/* Student navigation links */}
              {isVerifiedStudent && (
                <>
                  <nav aria-label="Explore">
                    <h2 className="text-sm font-bold text-foreground">
                      Explore
                    </h2>

                    <ul className="mt-4 space-y-3 text-sm text-muted">
                      <li>
                        <Link
                          href="/companies"
                          className="hover:text-primary"
                        >
                          Companies
                        </Link>
                      </li>

                      <li>
                        <Link href="/drives" className="hover:text-primary">
                          Recruitment drives
                        </Link>
                      </li>
                    </ul>
                  </nav>

                  <nav aria-label="Contribute">
                    <h2 className="text-sm font-bold text-foreground">
                      Contribute
                    </h2>

                    <ul className="mt-4 space-y-3 text-sm text-muted">
                      <li>
                        <Link href="/submit" className="hover:text-primary">
                          Suggest a company
                        </Link>
                      </li>

                      <li>
                        <Link
                          href="/submit/drive"
                          className="hover:text-primary"
                        >
                          Add a drive
                        </Link>
                      </li>
                    </ul>
                  </nav>
                </>
              )}

              {/* Logged-out account links */}
              {!isVerifiedStudent && (
                <nav aria-label="Account">
                  <h2 className="text-sm font-bold text-foreground">
                    Student account
                  </h2>

                  <ul className="mt-4 space-y-3 text-sm text-muted">
                    <li>
                      <Link href="/login" className="hover:text-primary">
                        Sign in
                      </Link>
                    </li>

                    <li>
                      <Link href="/register" className="hover:text-primary">
                        Create account
                      </Link>
                    </li>
                  </ul>
                </nav>
              )}
            </div>

            {/* Copyright */}
            <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
              <p>
                © {new Date().getFullYear()} PlacementTrack. All rights
                reserved.
              </p>

              <p>Community-submitted. Admin-reviewed.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
