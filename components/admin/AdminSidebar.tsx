"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/companies", label: "Companies" },
  { href: "/admin/drives", label: "Drives" },
  { href: "/admin/experiences", label: "Experiences" },
  { href: "/admin/students", label: "Students" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin navigation"
      className="flex gap-1 overflow-x-auto border-b border-border pb-3 lg:flex-col lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5"
    >
      <p className="hidden px-3 pb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted lg:block">
        Moderation
      </p>

      {links.map((link) => {
        const active =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              active
                ? "bg-primary/10 text-primary"
                : "text-muted hover:bg-surface-secondary hover:text-foreground"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
