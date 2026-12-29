"use client";

import { useRef, useState } from "react";

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";
export const VIDEO_ACCEPT = "video/mp4,video/webm,video/quicktime";

/** Same limits as app/admin/api/upload/route.ts, checked first so nobody waits for an upload that will be refused. */
function refusal(file: File, accept: string) {
  const megabytes = file.size / 1024 / 1024;
  if (!accept.split(",").includes(file.type)) {
    return accept === VIDEO_ACCEPT
      ? `« ${file.name} » n'est pas une vidéo MP4, WebM ou MOV.`
      : `« ${file.name} » n'est pas une image JPG, PNG, WebP, AVIF ou GIF.`;
  }
  if (accept === VIDEO_ACCEPT && megabytes > 300) return `« ${file.name} » est trop lourde (300 Mo maximum).`;
  if (accept !== VIDEO_ACCEPT && megabytes > 20) return `« ${file.name} » est trop lourde (20 Mo maximum).`;
}

/** Sends one file to Zipline through /admin/api/upload. XMLHttpRequest, because fetch does not report progress. */
function sendFile(file: File, onProgress: (percent: number) => void) {
  return new Promise<{ url: string; fileId?: string }>((resolve, reject) => {
    const body = new FormData();
    body.append("file", file);
    const request = new XMLHttpRequest();
    request.open("POST", "/admin/api/upload");
    request.responseType = "json";
    request.upload.onprogress = (event) => event.lengthComputable && onProgress(Math.round((event.loaded / event.total) * 100));
    request.onerror = () => reject(new Error("L'envoi a échoué. Vérifiez votre connexion."));
    request.onload = () => {
      const data = request.response as { url?: string; fileId?: string; error?: string } | null;
      if (request.status === 200 && data?.url) resolve({ url: data.url, fileId: data.fileId });
      else reject(new Error(data?.error ?? "L'envoi a échoué."));
    };
    request.send(body);
  });
}

type UploadOptions = {
  accept?: string;
  multiple?: boolean;
  onUploaded: (file: { url: string; fileId?: string }) => void;
  onUploadingChange?: (uploading: boolean) => void;
};

/** Everything an upload field needs: file picker, drag and drop, progress, error. */
export function useUpload({ accept = IMAGE_ACCEPT, multiple, onUploaded, onUploadingChange }: UploadOptions) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ percent: number; index: number; count: number }>();
  const [error, setError] = useState<string>();
  const [over, setOver] = useState(false);
  const uploading = progress !== undefined;

  async function upload(picked: File[]) {
    const files = multiple ? picked : picked.slice(0, 1);
    if (files.length === 0 || uploading) return;
    setError(undefined);
    onUploadingChange?.(true);
    const failures: string[] = [];
    // One at a time: keeps the picked order and spares the file server.
    for (const [index, file] of files.entries()) {
      setProgress({ percent: 0, index, count: files.length });
      try {
        const problem = refusal(file, accept);
        if (problem) throw new Error(problem);
        onUploaded(await sendFile(file, (percent) => setProgress({ percent, index, count: files.length })));
      } catch (err) {
        failures.push(err instanceof Error ? err.message : "L'envoi a échoué.");
      }
    }
    setError([...new Set(failures)].join(" ") || undefined);
    setProgress(undefined);
    onUploadingChange?.(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  const hasFiles = (event: React.DragEvent) => event.dataTransfer.types.includes("Files");
  return {
    uploading,
    error,
    /** "Envoi… 40 %" or "Envoi 2/5… 40 %" */
    status: progress && `Envoi ${progress.count > 1 ? `${progress.index + 1}/${progress.count} ` : ""}: ${progress.percent} %`,
    pick: () => inputRef.current?.click(),
    /** Spread on the box that accepts dropped files. */
    dropProps: {
      "data-drop": over ? "" : undefined,
      onDragOver: (event: React.DragEvent) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setOver(true);
      },
      onDragLeave: (event: React.DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      },
      onDrop: (event: React.DragEvent) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setOver(false);
        void upload(Array.from(event.dataTransfer.files));
      },
    },
    /** Hidden file input, to place anywhere in the field. */
    input: (
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          event.stopPropagation();
          void upload(Array.from(event.target.files ?? []));
        }}
      />
    ),
  };
}

/** Shared look of the boxes that accept dropped files. */
export const DROP_BOX = "border border-dashed border-input transition-colors data-drop:border-paper data-drop:bg-accent";
