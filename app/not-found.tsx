import type { Metadata } from "next";

import { NotFoundScreen } from "@/components/site/not-found-screen";
import { SiteShell } from "@/components/site/shell";

export const metadata: Metadata = { title: "Page introuvable" };
export const revalidate = 300;

export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundScreen />
    </SiteShell>
  );
}
