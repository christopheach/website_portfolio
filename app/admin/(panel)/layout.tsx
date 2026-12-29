import Link from "next/link";
import { ArrowUpRightIcon, LogOutIcon } from "lucide-react";

import { logout } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/admin/admin-nav";

const CELL =
  "caps flex h-14 cursor-pointer items-center gap-2 border-l border-line px-4 transition-colors hover:bg-panel focus-visible:-outline-offset-4! tab:h-16 tab:px-5";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-ink/90 backdrop-blur-md">
        <div className="flex justify-between">
          <div className="flex">
            <Link href="/admin" aria-label="Accueil du backoffice" className="flex items-center border-line px-4 focus-visible:-outline-offset-4! tab:border-r tab:px-5 desk:px-6">
              <img src="/logo-studio-cabines-white.svg" alt="Studio Cabines" width={3181} height={1543} className="h-8 w-auto tab:h-9" />
            </Link>
            <AdminNav className="max-tab:hidden" />
          </div>
          <div className="flex">
            <a href="/" target="_blank" rel="noreferrer" className={CELL}>
              Voir le site
              <ArrowUpRightIcon aria-hidden className="size-4" />
            </a>
            <form action={logout}>
              <button type="submit" className={CELL} title="Déconnexion">
                <span className="max-desk:sr-only">Déconnexion</span>
                <LogOutIcon aria-hidden className="size-4" />
              </button>
            </form>
          </div>
        </div>
        <AdminNav className="h-11 border-t border-line tab:hidden" />
      </header>
      <main id="main">{children}</main>
    </>
  );
}
