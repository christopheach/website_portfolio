"use client";

import { useState } from "react";
import { PlusIcon, Trash2Icon } from "lucide-react";

import type { GalleryMedia } from "@/types/project";
import { cn } from "@/lib/utils";
import { FieldError } from "@/components/admin/form";
import { DragHandle, moved, MoveButtons, useSortable } from "@/components/admin/sortable";
import { Thumb } from "@/components/admin/ui";
import { DROP_BOX, useUpload } from "@/components/admin/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  defaultValue?: GalleryMedia[];
  hint: string;
  error?: string;
  onUploadingChange?: (uploading: boolean) => void;
  onEdit?: () => void;
};

/** Ordered list of photos, sent with the form as JSON in the hidden `gallery` input. */
export function GalleryUpload({ defaultValue = [], hint, error, onUploadingChange, onEdit }: Props) {
  const [items, setItems] = useState<GalleryMedia[]>(defaultValue);
  const edit = (change: (current: GalleryMedia[]) => GalleryMedia[]) => {
    setItems(change);
    onEdit?.();
  };
  const upload = useUpload({
    multiple: true,
    onUploaded: (file) => edit((current) => [...current, { ...file, alt: "" }]),
    onUploadingChange,
  });
  const move = (from: number, to: number) => edit((current) => moved(current, from, to));
  const sort = useSortable(move);

  return (
    <div role="group" aria-label="Photos" className="space-y-2.5">
      <p className="caps text-[0.6875rem]">
        Photos{items.length > 0 && <span className="text-mute"> ({items.length})</span>}
      </p>

      {items.length > 0 && (
        <ul className="border-t border-line">
          {items.map((item, index) => (
            <li
              key={item.url}
              {...sort.row(index)}
              className="flex flex-wrap items-center gap-3 border-b border-line py-3 transition-[background-color,opacity] data-dragged:opacity-40 data-over:bg-accent"
            >
              <DragHandle {...sort.handle(index)} />
              <Thumb src={item.url} className="size-20" />
              <Input
                value={item.alt}
                maxLength={200}
                placeholder="Ce que montre la photo (facultatif)"
                aria-label={`Description de la photo ${index + 1}`}
                className="min-w-0 flex-1"
                onChange={(event) =>
                  setItems((current) => current.map((it, i) => (i === index ? { ...it, alt: event.target.value } : it)))
                }
              />
              <div className="flex shrink-0 max-tab:w-full max-tab:justify-end">
                <MoveButtons index={index} count={items.length} title={`Photo ${index + 1}`} onMove={move} />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="hover:text-destructive"
                  onClick={() => edit((current) => current.filter((_, i) => i !== index))}
                  aria-label={`Retirer la photo ${index + 1}`}
                  title="Retirer"
                >
                  <Trash2Icon aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div {...upload.dropProps} className={cn("flex flex-wrap items-center gap-x-5 gap-y-3 p-5", DROP_BOX)}>
        <Button type="button" variant="outline" disabled={upload.uploading} onClick={upload.pick}>
          <PlusIcon aria-hidden />
          {upload.status ?? "Ajouter des photos"}
        </Button>
        <p className="hidden text-sm text-mute pointer-fine:block">Ou glissez-les ici, plusieurs à la fois.</p>
      </div>
      <p className="text-sm text-mute">{hint}</p>
      <FieldError message={upload.error ?? error} />
      {upload.input}
      <input type="hidden" name="gallery" value={JSON.stringify(items)} />
    </div>
  );
}
