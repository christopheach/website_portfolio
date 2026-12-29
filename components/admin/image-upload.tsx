"use client";

import { useState } from "react";

import type { StoredMedia } from "@/types/project";
import { cn } from "@/lib/utils";
import { FieldError } from "@/components/admin/form";
import { Thumb } from "@/components/admin/ui";
import { DROP_BOX, useUpload } from "@/components/admin/upload";
import { Button } from "@/components/ui/button";

type Props = {
  /** Prefix of the hidden inputs submitted with the form: `<name>Url` and `<name>FileId`. */
  name: string;
  label: string;
  hint?: string;
  defaultValue?: StoredMedia;
  error?: string;
  onUploadingChange?: (uploading: boolean) => void;
  onEdit?: () => void;
};

/**
 * Uploads the picked image to Zipline (through /admin/api/upload) right away, then keeps
 * the resulting URL in hidden inputs so the form only submits small text fields.
 */
export function ImageUpload({ name, label, hint, defaultValue, error, onUploadingChange, onEdit }: Props) {
  const [value, setValue] = useState<StoredMedia | undefined>(defaultValue);
  const change = (next: StoredMedia) => {
    setValue(next);
    onEdit?.();
  };
  const upload = useUpload({ onUploaded: change, onUploadingChange });
  // A new picture replaces the error of the last submit.
  const message = upload.error ?? (value === defaultValue ? error : undefined);

  return (
    <div role="group" aria-label={label} className="space-y-2.5">
      <p className="caps text-[0.6875rem]">{label}</p>
      <div {...upload.dropProps} className={cn("flex items-center gap-5 p-3", DROP_BOX, message && "border-destructive")}>
        <Thumb src={value?.url} className="aspect-4/5 w-28" />
        <div className="min-w-0 space-y-3">
          <Button
            type="button"
            variant="outline"
            disabled={upload.uploading}
            data-invalid={message ? true : undefined}
            onClick={upload.pick}
          >
            {upload.status ?? (value?.url ? "Remplacer" : "Choisir une image")}
          </Button>
          <p className="text-sm text-mute">
            <span className="hidden pointer-fine:inline">Ou glissez l&apos;image ici. </span>
            {hint}
          </p>
        </div>
      </div>
      <FieldError message={message} />
      {upload.input}
      <input type="hidden" name={`${name}Url`} value={value?.url ?? ""} />
      <input type="hidden" name={`${name}FileId`} value={value?.fileId ?? ""} />
    </div>
  );
}
