"use client";

import { useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, GripVerticalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Copy of `items` with one of them moved to another place. */
export function moved<T>(items: T[], from: number, to: number) {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Reordering by drag and drop (mouse). Always pair it with <MoveButtons> for touch screens and keyboards. */
export function useSortable(onMove: (from: number, to: number) => void) {
  const [from, setFrom] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const reset = () => {
    setFrom(null);
    setOver(null);
  };

  return {
    /** For the <li>. */
    row: (index: number) => ({
      "data-sort-row": "",
      "data-over": from !== null && over === index && from !== index ? "" : undefined,
      "data-dragged": from === index ? "" : undefined,
      onDragOver: (event: React.DragEvent) => {
        if (from === null) return;
        event.preventDefault();
        setOver(index);
      },
      onDrop: (event: React.DragEvent) => {
        if (from === null) return;
        event.preventDefault();
        if (from !== index) onMove(from, index);
        reset();
      },
    }),
    /** For <DragHandle>. */
    handle: (index: number) => ({
      onDragStart: (event: React.DragEvent) => {
        const row = event.currentTarget.closest("[data-sort-row]");
        if (row) event.dataTransfer.setDragImage(row, 16, 16);
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", "");
        setFrom(index);
      },
      onDragEnd: reset,
    }),
  };
}

export function DragHandle(props: React.ComponentProps<"span">) {
  return (
    <span
      draggable
      aria-hidden
      title="Glisser pour déplacer"
      className="hidden shrink-0 cursor-grab p-1.5 text-mute transition-colors hover:text-paper active:cursor-grabbing pointer-fine:block"
      {...props}
    >
      <GripVerticalIcon className="size-5" />
    </span>
  );
}

export function MoveButtons({
  index,
  count,
  title,
  onMove,
}: {
  index: number;
  count: number;
  title: string;
  onMove: (from: number, to: number) => void;
}) {
  return (
    <>
      <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Monter « ${title} »`} title="Monter">
        <ArrowUpIcon aria-hidden />
      </Button>
      <Button type="button" variant="ghost" size="icon" disabled={index === count - 1} onClick={() => onMove(index, index + 1)} aria-label={`Descendre « ${title} »`} title="Descendre">
        <ArrowDownIcon aria-hidden />
      </Button>
    </>
  );
}
