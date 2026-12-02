"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LogoutButton from "@/components/LogoutButton";
import ThemeToggle from "@/components/ThemeToggle";
import { Avatar, Icon } from "@/components/ui";
import { button } from "@/components/ui/styles";

const mainLinks = [
  { label: "Home", href: "/" },
  { label: "Guide", href: "/guide" },
  { label: "Companies", href: "/companies" },
  { label: "Drives", href: "/drives" },
  { label: "Seniors", href: "/seniors" },
];

const contributeLinks = [
  { label: "Share your experience", href: "/submit/experience", hint: "Help juniors prepare for a drive you sat" },
  { label: "Add a drive", href: "/submit/drive", hint: "Log a campus recruitment drive" },
  { label: "Suggest a company", href: "/submit", hint: "A recruiter that's missing from the list" },
];

type Props = {
  signedIn: boolean;
  isAdmin: boolean;
  name: string;
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Closes a popover when clicking outside it or pressing Escape. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

export default function Navbar({ signedIn, isAdmin, name }: Props) {
  const pathname = usePathname();
  const [menu, setMenu] = useState<null | "contribute" | "account" | "mobile">(null);
  const close = () => setMenu(null);

  // Close any open menu after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenu(null);
  }

  const contributeRef = useDismiss(menu === "contribute", close);
  const accountRef = useDismiss(menu === "account", close);
  const mobileRef = useDismiss(menu === "mobile", close);

  const links = isAdmin ? [...mainLinks, { label: "Admin", href: "/admin" }] : mainLinks;
  const contributeActive = pathname.startsWith("/submit");

  const navLink = (href: string) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive(pathname, href)
        ? "bg-primary-soft text-primary"
        : "text-muted hover:bg-surface-secondary hover:text-foreground"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur-xl">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8"
      >
        <Link href="/" className="flex items-center gap-2.5 rounded-lg" aria-label="PlacementTrack home">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-[13px] font-bold tracking-tight text-on-primary">
            PT
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-foreground">
            PlacementTrack
          </span>
        </Link>

        {/* Desktop links */}
        {signedIn && (
          <div className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className={navLink(link.href)}
              >
                {link.label}
              </Link>
            ))}

            <div ref={contributeRef} className="relative">
              <button
                type="button"
                aria-expanded={menu === "contribute"}
                aria-haspopup="true"
                onClick={() => setMenu(menu === "contribute" ? null : "contribute")}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  contributeActive || menu === "contribute"
                    ? "bg-primary-soft text-primary"
                    : "text-muted hover:bg-surface-secondary hover:text-foreground"
                }`}
              >
                Contribute
                <svg viewBox="0 0 20 20" className={`size-4 transition ${menu === "contribute" ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true">
                  <path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {menu === "contribute" && (
                <div className="absolute left-1/2 top-12 w-72 -translate-x-1/2 rounded-2xl border border-border bg-surface p-2 shadow-popover">
                  {contributeLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="block rounded-xl px-3 py-2.5 transition hover:bg-surface-secondary"
                    >
                      <span className="block text-sm font-semibold text-foreground">{link.label}</span>
                      <span className="mt-0.5 block text-xs text-muted">{link.hint}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right side */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {signedIn ? (
            <div ref={accountRef} className="relative hidden lg:block">
              <button
                type="button"
                aria-expanded={menu === "account"}
                aria-label="Account menu"
                onClick={() => setMenu(menu === "account" ? null : "account")}
                className="flex items-center gap-2 rounded-full border border-border bg-surface p-1 pr-3 transition hover:border-border-strong"
              >
                <Avatar name={name} size="sm" />
                <span className="max-w-32 truncate text-sm font-semibold text-foreground">
                  {name.split(" ")[0] || "Account"}
                </span>
              </button>
              {menu === "account" && (
                <div className="absolute right-0 top-12 w-56 rounded-2xl border border-border bg-surface p-2 shadow-popover">
                  <p className="truncate px-3 pb-2 pt-1 text-xs text-muted">
                    Signed in as <span className="font-semibold text-foreground">{name || "SJEC student"}</span>
                    {isAdmin && " · Admin"}
                  </p>
                  <Link href="/profile" className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-secondary">
                    My profile
                  </Link>
                  {isAdmin && (
                    <Link href="/admin" className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-secondary">
                      Review queue
                    </Link>
                  )}
                  <div className="mt-1 border-t border-border px-1 pt-2">
                    <LogoutButton />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className={button("ghost")}>
                Sign in
              </Link>
              <Link href="/register" className={button("primary")}>
                Create account
              </Link>
            </div>
          )}

          {/* Mobile menu */}
          <div ref={mobileRef} className={signedIn ? "lg:hidden" : "sm:hidden"}>
            <button
              type="button"
              aria-expanded={menu === "mobile"}
              aria-label={menu === "mobile" ? "Close menu" : "Open menu"}
              onClick={() => setMenu(menu === "mobile" ? null : "mobile")}
              className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface text-foreground"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d={menu === "mobile" ? "m18 6-12 12M6 6l12 12" : "M4 7h16M4 12h16M4 17h16"} />
              </svg>
            </button>

            {menu === "mobile" && (
              <div className="absolute inset-x-0 top-16 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-border bg-surface px-5 pb-6 pt-3 shadow-popover">
                {signedIn ? (
                  <>
                    {links.map((link) => (
                      <Link key={link.href} href={link.href} className={`block ${navLink(link.href)} py-3`}>
                        {link.label}
                      </Link>
                    ))}
                    <p className="mt-3 border-t border-border px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-muted">
                      Contribute
                    </p>
                    {contributeLinks.map((link) => (
                      <Link key={link.href} href={link.href} className={`flex items-center gap-2 ${navLink(link.href)} py-3`}>
                        <Icon name="plus" className="size-4" />
                        {link.label}
                      </Link>
                    ))}
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-4">
                      <Link href="/profile" className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Avatar name={name} size="sm" />
                        My profile
                      </Link>
                      <LogoutButton />
                    </div>
                  </>
                ) : (
                  <div className="grid gap-2 pt-2">
                    <Link href="/login" className={button("secondary", "lg")}>
                      Sign in
                    </Link>
                    <Link href="/register" className={button("primary", "lg")}>
                      Create account
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
