import Image from "next/image";

import type { ClientsContent } from "@/types/content";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/site/type";

/** One-colour versions of the logos in /public/clients, made to sit on the dark background. */
const MONO = new Set([
  "client-fleche",
  "creativor",
  "doritos",
  "galileo",
  "les-secrets-de-loly",
  "lisaa",
  "nike",
  "nyx",
  "oakley",
  "young-famous-paris",
]);

function monoLogo(src: string) {
  const name = src.match(/^\/clients\/([\w-]+)\.png$/)?.[1];
  return name && MONO.has(name) ? `/clients/mono/${name}.png` : undefined;
}

export function ClientWall({ label, items }: { label: string; items: ClientsContent["items"] }) {
  if (items.length === 0) return null;
  const five = items.length % 5 === 0;

  return (
    <section className="gutter pb-24">
      <Tag className="caps pb-4" rise>
        {label}
      </Tag>
      <ul className={cn("grid grid-cols-2 border-t border-l border-line", five ? "tab:grid-cols-5" : "tab:grid-cols-4")}>
        {items.map((client, index) => {
          const mono = monoLogo(client.logo.src);
          return (
            <li
              key={index}
              data-rise
              className="group relative flex h-[9.25rem] items-center justify-center border-r border-b border-line pb-6 tab:h-60"
            >
              <span
                aria-hidden
                className="absolute inset-0 bg-paper/6 opacity-0 transition-opacity duration-500 ease-swift group-hover:opacity-100"
              />
              {client.logo.src && (
                <Image
                  src={mono ?? client.logo.src}
                  alt=""
                  width={160}
                  height={80}
                  unoptimized={!!mono}
                  className={cn("relative h-11 w-26 object-contain tab:h-[4.75rem] tab:w-[min(10rem,72%)]", !mono && "grayscale")}
                />
              )}
              <span className="caps absolute inset-x-4 bottom-4 truncate text-mute transition-colors duration-500 ease-swift group-hover:text-paper">
                {client.name}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
