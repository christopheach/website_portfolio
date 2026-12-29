"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";

import type { FormState } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/input";
import { UnsavedGuard } from "@/components/admin/unsaved-guard";

/** What the project and article forms share: saving, errors, uploads in progress, unsaved changes. */
export function useAdminForm(save: (state: FormState, formData: FormData) => Promise<FormState>) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(save, {});
  const [uploads, setUploads] = useState(0);
  const [dirty, setDirty] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const errors = state.fieldErrors ?? {};

  // Bring the first field to correct into view.
  useEffect(() => {
    if (!state.fieldErrors) return;
    const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]');
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: "center" });
  }, [state]);

  const onEdit = () => setDirty(true);
  return {
    errors,
    onEdit,
    formProps: {
      ref: formRef,
      noValidate: true,
      onChange: onEdit,
      // Submitting through onSubmit keeps the typed values if the server returns validation errors
      // (a plain `action` would reset the form).
      onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      },
    },
    /** For <ImageUpload> and <GalleryUpload>. */
    uploadProps: {
      onEdit,
      onUploadingChange: (uploading: boolean) => setUploads((count) => count + (uploading ? 1 : -1)),
    },
    /** Attributes of a text field shown inside <FormField name={name}>. */
    field: (name: string) => ({
      id: name,
      name,
      "aria-invalid": errors[name] ? (true as const) : undefined,
      "aria-describedby": `${name}-hint ${name}-error`,
    }),
    bar: { error: state.error, pending, uploading: uploads > 0, dirty },
  };
}

export function FormField({
  name,
  label,
  optional,
  hint,
  error,
  className,
  children,
}: {
  name: string;
  label: string;
  optional?: boolean;
  hint?: React.ReactNode;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2.5", className)}>
      <Label htmlFor={name}>
        {label}
        {optional && <span className="text-mute"> (facultatif)</span>}
      </Label>
      {children}
      {hint && (
        <p id={`${name}-hint`} className="text-sm text-mute">
          {hint}
        </p>
      )}
      <FieldError id={`${name}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}

export function TextArea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "block w-full min-w-0 resize-y border border-input bg-surface px-3 py-2.5 leading-normal text-foreground outline-none",
        "transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

/** A choice between a few options, all visible. */
export function Choice<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
}: {
  name: string;
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="caps mb-2.5 text-[0.6875rem]">{label}</legend>
      <div className="flex flex-wrap">
        {options.map((option) => (
          <label
            key={option.value}
            className="caps -ml-px flex min-h-11 cursor-pointer items-center border border-input px-5 text-mute transition-colors first:ml-0 hover:text-paper has-checked:bg-paper has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-paper"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** On/off switch. */
export function Switch({ label, className, ...props }: { label: React.ReactNode } & React.ComponentProps<"input">) {
  return (
    <label className={cn("flex min-h-10 w-fit cursor-pointer items-center gap-3 has-disabled:cursor-wait", className)}>
      <input type="checkbox" role="switch" className="peer sr-only" {...props} />
      <span
        aria-hidden
        className="flex h-6 w-11 shrink-0 items-center border border-paper/40 p-[3px] transition-colors duration-300 peer-checked:bg-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-paper after:h-full after:w-4 after:bg-mute after:transition-[translate,background-color] after:duration-300 after:ease-swift peer-checked:after:translate-x-5 peer-checked:after:bg-ink"
      />
      <span className="caps">{label}</span>
    </label>
  );
}

/** Stays at the bottom of the screen: what is going on, cancel, save. Also asks before leaving with unsaved changes. */
export function SaveBar({
  error,
  pending,
  uploading,
  dirty,
  saved,
  back,
  label,
  requireDirty,
}: {
  error?: string;
  pending: boolean;
  uploading: boolean;
  dirty: boolean;
  /** Shown once everything is saved. */
  saved?: string;
  back: { href: string; label: string };
  label: string;
  /** Nothing to save until something changes. */
  requireDirty?: boolean;
}) {
  const status = uploading ? "Envoi des fichiers…" : dirty ? "Modifications non enregistrées" : saved;
  return (
    <div className="gutter sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-x-3 gap-y-2 border-t border-line bg-ink/90 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
      <UnsavedGuard active={dirty && !pending} />
      <p role="status" className="mr-auto text-sm text-mute max-tab:w-full">
        {error && !pending ? <span className="text-destructive">{error}</span> : status}
      </p>
      <Button asChild variant="ghost" size="lg">
        <Link href={back.href}>{back.label}</Link>
      </Button>
      <Button type="submit" size="lg" disabled={pending || uploading || (requireDirty && !dirty)} className="max-tab:flex-1">
        {pending ? "Enregistrement…" : label}
      </Button>
    </div>
  );
}
