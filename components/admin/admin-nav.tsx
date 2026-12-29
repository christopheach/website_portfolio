"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin", label: "Accueil" },
  { href: "/admin/projects", label: "Projets" },
  { href: "/admin/journal", label: "Journal" },
  { href: "/admin/content", label: "Contenu" },
];

export function AdminNav({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Backoffice" className={cn("flex", className)}>
      {LINKS.map(({ href, label }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "caps flex flex-1 items-center justify-center border-r border-line px-1 transition-colors last:border-r-0 focus-visible:-outline-offset-4! max-tab:text-[0.6875rem] tab:flex-none tab:px-6 tab:last:border-r",
              active ? "bg-paper text-ink" : "hover:bg-panel",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
