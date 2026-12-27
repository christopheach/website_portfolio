"use client";

import { useId, useRef, useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react";

import type { GalleryMedia } from "@/types/project";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadFile } from "@/components/admin/upload-file";

type Props = {
  defaultValue?: GalleryMedia[];
  hint?: string;
  error?: string;
  onUploadingChange?: (uploading: boolean) => void;
};

/** Ordered list of photos, sent with the form as JSON in the hidden `gallery` input. */
export function GalleryUpload({ defaultValue = [], hint, error, onUploadingChange }: Props) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<GalleryMedia[]>(defaultValue);
  const [remaining, setRemaining] = useState(0);
  const [uploadError, setUploadError] = useState<string>();
  const message = uploadError ?? error;

  async function upload(files: File[]) {
    if (files.length === 0) return;
    onUploadingChange?.(true);
    setUploadError(undefined);
    setRemaining(files.length);
    try {
      // One at a time: keeps the picked order and spares the file server.
      for (const file of files) {
        const uploaded = await uploadFile(file);
        setItems((current) => [...current, { ...uploaded, alt: "" }]);
        setRemaining((count) => count - 1);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "L'envoi a échoué.");
    } finally {
      setRemaining(0);
      onUploadingChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const move = (index: number, offset: -1 | 1) =>
    setItems((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(index + offset, 0, item);
      return next;
    });

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <span id={id} className="text-sm font-medium">
          Photos
        </span>
        <p className="text-xs text-muted-foreground">
          {hint ?? "Affichées dans cet ordre : une en grand, puis trois en mosaïque, et ainsi de suite."}
        </p>
      </div>

      {items.length > 0 && (
        <ul className="space-y-2" aria-labelledby={id}>
          {items.map((item, index) => (
            <li key={item.url} className="flex items-center gap-3">
              <img src={item.url} alt="" loading="lazy" className="size-14 shrink-0 rounded-md bg-muted object-cover" />
              <Input
                value={item.alt}
                maxLength={200}
                placeholder="Description de l'image"
                aria-label={`Description de la photo ${index + 1}`}
                onChange={(event) =>
                  setItems((current) => current.map((it, i) => (i === index ? { ...it, alt: event.target.value } : it)))
                }
              />
              <div className="flex shrink-0">
                <Button type="button" variant="ghost" size="icon-sm" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Monter la photo ${index + 1}`}>
                  <ArrowUpIcon aria-hidden />
                </Button>
                <Button type="button" variant="ghost" size="icon-sm" disabled={index === items.length - 1} onClick={() => move(index, 1)} aria-label={`Descendre la photo ${index + 1}`}>
                  <ArrowDownIcon aria-hidden />
                </Button>
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => setItems((current) => current.filter((_, i) => i !== index))} aria-label={`Retirer la photo ${index + 1}`}>
                  <Trash2Icon aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Button type="button" variant="secondary" size="sm" disabled={remaining > 0} onClick={() => inputRef.current?.click()}>
        <PlusIcon aria-hidden />
        {remaining > 0 ? `Envoi… (${remaining} restante${remaining > 1 ? "s" : ""})` : "Ajouter des photos"}
      </Button>
      {message && (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      )}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => upload(Array.from(event.target.files ?? []))}
      />
      <input type="hidden" name="gallery" value={JSON.stringify(items)} />
    </div>
  );
}
