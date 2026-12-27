"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const LINKS = [
  {
    href: "/admin",
    label: "Projets",
    active: (path: string) => path === "/admin" || path.startsWith("/admin/projects"),
  },
  { href: "/admin/journal", label: "Journal", active: (path: string) => path.startsWith("/admin/journal") },
  { href: "/admin/content", label: "Contenu", active: (path: string) => path.startsWith("/admin/content") },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Backoffice" className="flex items-center gap-1">
      {LINKS.map((link) => {
        const active = link.active(pathname);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-2.5 py-1.5 text-sm transition-colors",
              active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
