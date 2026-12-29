"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { LinkItem, SocialLink } from "@/types/content";
import { lockScroll } from "@/lib/smooth-scroll";
import { cn } from "@/lib/utils";
import { BarLink, SmartLink } from "@/components/site/links";
import { Tag } from "@/components/site/type";

type HeaderProps = {
  siteName: string;
  homeLabel: string;
  links: LinkItem[];
  latest?: { label: string; title: string; href: string; image: string };
  menu: { label: string; notes: string[]; open: string; close: string };
  email: string;
  socials: SocialLink[];
  place: string;
};

export function Header({ siteName, homeLabel, links, latest, menu, email, socials, place }: HeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the menu once the next page is there.
  useLayoutEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll("#main, #footer");
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const wide = window.matchMedia("(min-width: 50.625rem)");
    const onWide = () => wide.matches && setOpen(false);
    lockScroll(true);
    behind.forEach((element) => element.setAttribute("inert", ""));
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      lockScroll(false);
      behind.forEach((element) => element.removeAttribute("inert"));
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <header data-nav-bar className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          "relative z-1 flex h-16 items-stretch justify-between border-b backdrop-blur-md transition-colors duration-500",
          open ? "border-ink-line bg-transparent text-ink" : "border-line bg-ink/72 text-paper",
        )}
      >
        <Link
          href="/"
          aria-label={homeLabel}
          className="flex items-center px-4 focus-visible:-outline-offset-4! tab:border-r tab:border-line tab:px-5 desk:px-6"
        >
          <img
            src="/logo-studio-cabines-white.svg"
            alt={siteName}
            width={3181}
            height={1543}
            className={cn("h-9 w-auto transition-[filter] duration-500", open && "brightness-0")}
          />
        </Link>

        <nav aria-label={menu.label} className="hidden items-stretch tab:flex">
          {latest && (
            <Link
              href={latest.href}
              className="group mono hidden items-center gap-3 border-l border-line px-6 focus-visible:-outline-offset-4! desk:flex"
            >
              <span className="relative size-8 overflow-hidden bg-panel">
                {latest.image && (
                  <Image
                    src={latest.image}
                    alt=""
                    fill
                    sizes="32px"
                    className="object-cover object-[50%_22%] transition-transform duration-500 ease-swift group-hover:scale-110"
                  />
                )}
              </span>
              <span>
                {latest.label} {latest.title}
              </span>
            </Link>
          )}
          {links.map((link) => (
            <BarLink key={link.href} href={link.href} current={current(link.href)} className="border-l border-line">
              {link.label}
            </BarLink>
          ))}
        </nav>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? menu.close : menu.open}
          onClick={() => setOpen(!open)}
          className="caps flex items-center px-4 text-[0.6875rem] focus-visible:-outline-offset-4! tab:hidden"
        >
          <span aria-hidden className="relative block h-[1.4em] overflow-hidden">
            <span className={cn("block transition-transform duration-500 ease-swift", open && "-translate-y-1/2")}>
              <span className="block text-right">Menu</span>
              <span className="block border-b border-current leading-[1.3]">Fermer</span>
            </span>
          </span>
        </button>
      </div>

      <div
        id="menu"
        inert={!open}
        className={cn(
          "absolute inset-x-0 top-0 overflow-hidden bg-paper text-ink transition-[height] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] tab:hidden",
          open ? "h-dvh" : "h-0",
        )}
      >
        <div className="flex h-dvh flex-col overflow-y-auto px-4 pt-16 pb-6" data-lenis-prevent>
          <Tag className="border-b border-ink-line py-5 text-ink-mute">{menu.label}</Tag>
          <nav aria-label={menu.label}>
            {links.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current(link.href)}
                onClick={() => pathname === link.href && setOpen(false)}
                className="flex h-[6.625rem] flex-col justify-center gap-2 border-b border-ink-line"
              >
                <span className="display text-5xl leading-[0.9]">{link.label}</span>
                {menu.notes[index] && <span className="caps text-ink-mute">{menu.notes[index]}</span>}
              </Link>
            ))}
          </nav>
          <div className="caps mt-auto flex flex-col gap-3 pt-10">
            <SmartLink href={`mailto:${email}`}>{email}</SmartLink>
            <ul className="flex flex-wrap gap-5">
              {socials.map((social) => (
                <li key={social.href}>
                  <SmartLink href={social.href}>{social.label}</SmartLink>
                </li>
              ))}
            </ul>
            <p className="text-ink-mute">{place}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
