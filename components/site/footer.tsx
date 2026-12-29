import type { SocialLink } from "@/types/content";
import { BarLink } from "@/components/site/links";

export function Footer({ copyright, email, socials }: { copyright: string; email: string; socials: SocialLink[] }) {
  return (
    <footer
      id="footer"
      className="caps relative z-10 border-t border-line bg-ink text-paper tab:flex tab:h-16 tab:items-stretch tab:justify-between"
    >
      <p className="flex min-h-14 items-center justify-center px-4 py-3 text-center text-mute tab:border-r tab:border-line tab:px-5 tab:text-left desk:px-6">
        {copyright}
      </p>
      <div className="flex flex-wrap tab:flex-nowrap">
        <BarLink
          href={`mailto:${email}`}
          className="w-full justify-center border-t border-line max-tab:h-14 max-tab:[--roll:3.5rem] tab:w-auto tab:border-t-0 tab:border-l"
        >
          {email}
        </BarLink>
        {socials.map((social) => (
          <BarLink
            key={social.href}
            href={social.href}
            className="flex-1 justify-center border-t border-line not-last:border-r max-tab:h-14 max-tab:[--roll:3.5rem] tab:border-t-0 tab:border-l tab:not-last:border-r-0"
          >
            {social.label}
          </BarLink>
        ))}
      </div>
    </footer>
  );
}
