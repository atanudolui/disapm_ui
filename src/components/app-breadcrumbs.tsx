"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface BreadcrumbEntry {
  label: string;
  href?: string;
}

const PAGE_BREADCRUMBS: Record<string, BreadcrumbEntry[]> = {
  "/dashboard": [{ label: "Dashboard" }],
  "/ghats": [
    { label: "Dashboard", href: "/dashboard" },
    {
      label: "Chhat Puja Dashboard",
      href: "/modules/chhath-puja/dashboard",
    },
    { label: "Ghats" },
  ],
  "/reports": [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Action Taken Report" },
  ],
  "/users": [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Users" },
  ],
  "/change-password": [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Change password" },
  ],
  "/modules/chhath-puja/dashboard": [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Services", href: "/dashboard" },
    { label: "Chhath Puja" },
  ],
  "/modules/judicial-munsikhana/dashboard": [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Services", href: "/dashboard" },
    { label: "Judicial Munsikhana" },
  ],
  "/login": [{ label: "Login" }],
};

export function AppBreadcrumbs({ entries }: { entries?: BreadcrumbEntry[] }) {
  const pathname = usePathname();
  const resolvedEntries = entries ?? PAGE_BREADCRUMBS[pathname] ?? [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Page" },
  ];

  return (
    <nav className="app-breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {resolvedEntries.map((entry, index) => (
          <li key={`${entry.label}-${index}`}>
            {entry.href ? (
              <Link href={entry.href}>{entry.label}</Link>
            ) : (
              <span aria-current="page">{entry.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
