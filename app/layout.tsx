import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Inter } from "next/font/google";
import Link from "next/link";
import { cookies } from "next/headers";

import Navbar from "@/components/layout/Navbar";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

import "./globals.css";

const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = Fraunces({ subsets: ["latin"], variable: "--font-heading", display: "swap" });
const code = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-code",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Campus placement prep for SJEC students`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "SJEC placements",
    "St Joseph Engineering College placements",
    "campus placement preparation",
    "interview experiences",
    "placement drives",
    "aptitude test",
    "first year placement guide",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Campus placement prep for SJEC students`,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Campus placement prep for SJEC students`,
    description: SITE_DESCRIPTION,
  },
};

const footerLinks = {
  Explore: [
    { label: "Companies", href: "/companies" },
    { label: "Recruitment drives", href: "/drives" },
    { label: "Seniors directory", href: "/seniors" },
  ],
  Contribute: [
    { label: "Share your experience", href: "/submit/experience" },
    { label: "Add a drive", href: "/submit/drive" },
    { label: "Suggest a company", href: "/submit" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Only verified SJEC email accounts get the student navigation.
  const signedIn =
    !!user && !!user.email_confirmed_at && !!user.email?.toLowerCase().endsWith("@sjec.ac.in");

  let isAdmin = false;
  let name = "";
  if (signedIn) {
    const [{ data: admin }, { data: profile }] = await Promise.all([
      supabase.rpc("is_admin"),
      supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    ]);
    isAdmin = admin === true;
    name =
      profile?.full_name?.trim() ||
      (typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "");
  }

  const cookieStore = await cookies();
  const theme = cookieStore.get("placementtrack-theme")?.value === "dark" ? "dark" : "light";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${theme} ${body.variable} ${heading.variable} ${code.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-on-primary"
        >
          Skip to main content
        </a>

        <Navbar signedIn={signedIn} isAdmin={isAdmin} name={name} />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <footer className="border-t border-border bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              <div className="lg:col-span-2">
                <Link href="/" className="inline-flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-[13px] font-bold text-on-primary">
                    PT
                  </span>
                  <span className="font-display text-lg font-semibold text-foreground">PlacementTrack</span>
                </Link>
                <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
                  Where SJEC seniors pass on what they learned from campus placements, so
                  juniors walk in prepared.
                </p>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-muted-light">
                  Community-submitted · Coordinator-reviewed
                </p>
              </div>

              {signedIn ? (
                Object.entries(footerLinks).map(([heading, links]) => (
                  <nav key={heading} aria-label={heading}>
                    <h2 className="text-sm font-semibold text-foreground">{heading}</h2>
                    <ul className="mt-4 space-y-3 text-sm text-muted">
                      {links.map((link) => (
                        <li key={link.href}>
                          <Link href={link.href} className="transition hover:text-primary">
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))
              ) : (
                <nav aria-label="Account">
                  <h2 className="text-sm font-semibold text-foreground">Student account</h2>
                  <ul className="mt-4 space-y-3 text-sm text-muted">
                    <li>
                      <Link href="/login" className="transition hover:text-primary">Sign in</Link>
                    </li>
                    <li>
                      <Link href="/register" className="transition hover:text-primary">Create account</Link>
                    </li>
                  </ul>
                </nav>
              )}
            </div>

            <p className="mt-10 border-t border-border pt-6 text-xs text-muted">
              © {new Date().getFullYear()} PlacementTrack · Built for the SJEC community
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
