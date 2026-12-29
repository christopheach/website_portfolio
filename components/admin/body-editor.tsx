"use client";

import { useRef, useState } from "react";

import { articleSections } from "@/lib/article";
import { TextArea } from "@/components/admin/form";
import { Button } from "@/components/ui/button";

const MARKS = [
  { prefix: "## ", label: "Sous-titre" },
  { prefix: "> ", label: "Citation" },
];

type Props = Omit<React.ComponentProps<"textarea">, "value" | "defaultValue"> & { defaultValue?: string; onEdit: () => void };

/** Text of an article, with buttons for subtitles and quotes and a preview, so nobody has to know the signs. */
export function BodyEditor({ defaultValue = "", onEdit, ...props }: Props) {
  const [value, setValue] = useState(defaultValue);
  const [preview, setPreview] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  /** Adds the sign at the start of the current line, or removes it if it is already there. */
  function toggleMark(prefix: string) {
    const area = ref.current;
    if (!area) return;
    const cursor = area.selectionStart;
    const start = value.slice(0, cursor).lastIndexOf("\n") + 1;
    const line = value.slice(start);
    const existing = MARKS.find((mark) => line.startsWith(mark.prefix))?.prefix ?? "";
    const added = existing === prefix ? "" : prefix;
    setValue(value.slice(0, start) + added + line.slice(existing.length));
    onEdit();
    const next = Math.max(start, cursor + added.length - existing.length);
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(next, next);
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1 border border-b-0 border-input p-1">
        {MARKS.map((mark) => (
          <Button key={mark.prefix} type="button" variant="ghost" disabled={preview} onClick={() => toggleMark(mark.prefix)}>
            {mark.label}
          </Button>
        ))}
        <Button type="button" variant="ghost" className="ml-auto aria-pressed:bg-paper aria-pressed:text-ink" aria-pressed={preview} onClick={() => setPreview(!preview)}>
          Aperçu
        </Button>
      </div>
      {preview && (
        <div className="min-h-100 space-y-6 border border-input p-5">
          {articleSections(value)
            .flat()
            .map((block, index) =>
              block.type === "heading" ? (
                <h3 key={index} className="display text-[2.5rem]">{block.text}</h3>
              ) : block.type === "quote" ? (
                <blockquote key={index} className="copy border-l border-current pl-6 text-mute italic">{block.text}</blockquote>
              ) : (
                <p key={index} className="copy">{block.text}</p>
              ),
            )}
          {!value.trim() && <p className="copy text-mute">Rien à afficher pour l&apos;instant.</p>}
        </div>
      )}
      {/* Stays in the page during the preview: it is what the form sends. */}
      <TextArea ref={ref} {...props} value={value} onChange={(event) => setValue(event.target.value)} className={preview ? "hidden" : undefined} />
    </div>
  );
}
