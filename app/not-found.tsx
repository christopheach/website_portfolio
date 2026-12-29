import type { Metadata } from "next";

import { NotFoundScreen } from "@/components/site/not-found-screen";
import { SiteShell } from "@/components/site/shell";

export const metadata: Metadata = { title: "Page introuvable" };
export const dynamic = "force-dynamic";

export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundScreen />
    </SiteShell>
  );
}
