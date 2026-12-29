"use client";

import { useEffect } from "react";

import { PageHead } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <PageHead
      title="Un problème est survenu"
      text="Le site public n'est pas touché. Réessayez dans une minute ; si le problème continue, prévenez la personne qui s'occupe du site."
    >
      <Button size="lg" onClick={() => retry()}>
        Réessayer
      </Button>
    </PageHead>
  );
}
