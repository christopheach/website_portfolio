"use client";

import { useState } from "react";
import Image from "next/image";
import { PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import type { VideoEmbed } from "@/lib/video-embed";
import { cn } from "@/lib/utils";

type VideoPlayerProps = { embed: VideoEmbed; poster: string; title: string; playLabel: string };

/** Film of a project. Nothing is requested from YouTube or Vimeo before the visitor presses play. */
export function VideoPlayer({ embed, poster, title, playLabel }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const vertical = embed.kind === "iframe" && embed.vertical;

  return (
    <div className={cn("relative overflow-hidden bg-panel", vertical ? "mx-auto aspect-9/16 w-full max-w-md" : "aspect-video")}>
      {playing ? (
        embed.kind === "iframe" ? (
          <iframe
            src={embed.src}
            title={title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="size-full"
          />
        ) : (
          <video src={embed.src} poster={poster || undefined} controls autoPlay playsInline className="size-full object-contain" />
        )
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`${playLabel} : ${title}`}
          className="group absolute inset-0 grid cursor-pointer place-items-center focus-visible:-outline-offset-4!"
        >
          {poster && (
            <Image
              src={poster}
              alt=""
              fill
              sizes="97vw"
              className="object-cover transition-transform duration-900 ease-swift group-hover:scale-103"
            />
          )}
          <span className="absolute inset-0 bg-ink/35" />
          <span className="caps relative flex items-center gap-3 border border-paper/40 bg-ink/40 px-4 py-3 backdrop-blur-sm transition-colors duration-500 group-hover:border-paper">
            <HugeiconsIcon icon={PlayIcon} size={16} strokeWidth={1.5} aria-hidden />
            {playLabel}
          </span>
        </button>
      )}
    </div>
  );
}
