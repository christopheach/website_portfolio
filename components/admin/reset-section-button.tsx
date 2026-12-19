"use client";

import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Deletes the saved edits of a section after a confirmation: the site shows the original content again. */
export function ResetSectionButton({ action, label }: { action: () => Promise<void>; label: string }) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(`Remettre la section « ${label} » comme à l'origine ? Vos modifications seront perdues.`)) {
          event.preventDefault();
        }
      }}
    >
      <Button type="submit" variant="ghost" size="sm">
        <RotateCcwIcon aria-hidden />
        Contenu d&apos;origine
      </Button>
    </form>
  );
}
