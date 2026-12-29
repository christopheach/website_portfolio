"use client";

import { useTransition } from "react";
import { RotateCcwIcon } from "lucide-react";

import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button } from "@/components/ui/button";

/** Deletes the saved edits of a section after a confirmation: the site shows the original content again. */
export function ResetSectionButton({ action, label }: { action: () => Promise<void>; label: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <ConfirmDialog
      title="Revenir au contenu d'origine ?"
      text={`Toutes vos modifications de « ${label} » seront perdues.`}
      action="Tout remettre"
      onConfirm={() => startTransition(action)}
    >
      <Button variant="ghost" size="lg" disabled={pending}>
        <RotateCcwIcon aria-hidden />
        Contenu d&apos;origine
      </Button>
    </ConfirmDialog>
  );
}
