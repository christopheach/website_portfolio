"use client";

import { AlertDialog } from "radix-ui";

import { Button } from "@/components/ui/button";

/** Asks before something that cannot be undone. `children` is the button that opens it; without one, use `open`. */
export function ConfirmDialog({
  title,
  text,
  action,
  cancel = "Annuler",
  onConfirm,
  open,
  onOpenChange,
  children,
}: {
  title: string;
  text: string;
  action: string;
  cancel?: string;
  onConfirm: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      {children && <AlertDialog.Trigger asChild>{children}</AlertDialog.Trigger>}
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <AlertDialog.Content className="admin fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-120 -translate-1/2 space-y-4 bg-paper p-6 text-ink tab:p-8">
          <AlertDialog.Title className="display text-[2.5rem] text-balance break-words">{title}</AlertDialog.Title>
          <AlertDialog.Description className="copy text-ink-mute">{text}</AlertDialog.Description>
          <div className="flex flex-wrap gap-3 pt-2">
            <AlertDialog.Cancel asChild>
              <Button variant="outline" size="lg" className="border-ink/25 text-ink hover:bg-ink/8">
                {cancel}
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button size="lg" className="bg-ink text-paper hover:bg-ink/85" onClick={onConfirm}>
                {action}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
