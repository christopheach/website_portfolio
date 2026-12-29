"use client";

import { startTransition, useOptimistic, useState } from "react";
import Link from "next/link";
import { ArrowUpRightIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { cn } from "@/lib/utils";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { FieldError, Switch } from "@/components/admin/form";
import { DragHandle, moved, MoveButtons, useSortable } from "@/components/admin/sortable";
import { Thumb } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";

export type ListItem = {
  id: string;
  title: string;
  /** Short line under the title. */
  meta: string;
  cover: string;
  published: boolean;
  /** Form of the item. */
  editHref: string;
  /** Its page on the site, when published. */
  siteHref?: string;
};

type Props = {
  items: ListItem[];
  onToggle: (id: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  /** Gets every id in the new order. Without it, the list cannot be reordered. */
  onReorder?: (ids: string[]) => Promise<void>;
};

/** The projects or articles, one per line. Changes show at once and are undone if the server refuses them. */
export function ItemList({ items: savedItems, onToggle, onRemove, onReorder }: Props) {
  const [items, setItems] = useOptimistic(savedItems);
  const [error, setError] = useState<string>();

  const run = (next: ListItem[], action: () => Promise<void>) =>
    startTransition(async () => {
      setItems(next);
      try {
        await action();
        setError(undefined);
      } catch {
        setError("La modification n'a pas été enregistrée. Rechargez la page et réessayez.");
      }
    });
  const move = (from: number, to: number) => {
    const next = moved(items, from, to);
    run(next, () => onReorder!(next.map((item) => item.id)));
  };
  const sort = useSortable(move);

  return (
    <>
      <div className="gutter empty:hidden">{error && <div className="py-4"><FieldError message={error} /></div>}</div>
      <ul>
        {items.map((item, index) => (
          <li
            key={item.id}
            {...(onReorder && sort.row(index))}
            className="gutter flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-4 transition-[background-color,opacity] hover:bg-panel data-dragged:opacity-40 data-over:bg-accent tab:flex-nowrap tab:gap-x-6"
          >
            {onReorder && <DragHandle {...sort.handle(index)} />}
            <Link
              href={item.editHref}
              className={cn(
                "flex min-w-0 flex-1 basis-60 items-center gap-4 transition-opacity tab:gap-6",
                !item.published && "opacity-50 hover:opacity-100",
              )}
            >
              <Thumb src={item.cover} className="size-20 tab:size-24" />
              <span className="min-w-0 space-y-2">
                <span className="display block text-[1.75rem] text-balance break-words tab:text-[2.5rem]">{item.title}</span>
                <span className="mono block text-mute">{item.meta}</span>
              </span>
            </Link>
            <div className="flex items-center gap-1 max-tab:w-full">
              <Switch
                className="mr-auto tab:mr-4 tab:w-36"
                checked={item.published}
                label={item.published ? "En ligne" : "Brouillon"}
                aria-label={`« ${item.title} » visible sur le site`}
                onChange={() =>
                  run(
                    items.map((it) => (it.id === item.id ? { ...it, published: !it.published } : it)),
                    () => onToggle(item.id),
                  )
                }
              />
              {onReorder && <MoveButtons index={index} count={items.length} title={item.title} onMove={move} />}
              {item.published && item.siteHref ? (
                <Button asChild variant="ghost" size="icon">
                  <a href={item.siteHref} target="_blank" rel="noreferrer" aria-label={`Voir « ${item.title} » sur le site`} title="Voir sur le site">
                    <ArrowUpRightIcon aria-hidden />
                  </a>
                </Button>
              ) : (
                <span className="size-9 max-tab:hidden" />
              )}
              <Button asChild variant="ghost" size="icon">
                <Link href={item.editHref} aria-label={`Modifier « ${item.title} »`} title="Modifier">
                  <PencilIcon aria-hidden />
                </Link>
              </Button>
              <ConfirmDialog
                title={`Supprimer « ${item.title} » ?`}
                text="Le texte et les images seront effacés pour toujours. Pour le retirer du site sans le perdre, passez-le plutôt en brouillon."
                action="Supprimer"
                onConfirm={() => run(items.filter((it) => it.id !== item.id), () => onRemove(item.id))}
              >
                <Button variant="ghost" size="icon" className="hover:text-destructive" aria-label={`Supprimer « ${item.title} »`} title="Supprimer">
                  <Trash2Icon aria-hidden />
                </Button>
              </ConfirmDialog>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
