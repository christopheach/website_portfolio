import * as React from "react";

import type { SocialPlatform } from "@/types/content";

type IconProps = React.SVGProps<SVGSVGElement>;

const base = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function InstagramIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

function YoutubeIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="2.5" y="5" width="19" height="14" rx="4" />
      <path d="m10 9.5 4.5 2.5-4.5 2.5z" fill="currentColor" />
    </svg>
  );
}

function XIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 4h4.5L20 20h-4.5z" />
      <path d="M19.5 4 13.4 10.6M4.5 20l6.1-6.6" />
    </svg>
  );
}

function LinkedinIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 11v5.5M8 7.75v.01M12 16.5V11m0 2.5a2.5 2.5 0 0 1 5 0v3" />
    </svg>
  );
}

function ThreadsIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M17.7 7.2A7.6 7.6 0 1 0 19.2 15.6C19.9 13 18 11.2 14.6 11.2 11.6 11.2 9.5 12.1 9.5 13.7 9.5 15.2 11 15.9 12.5 15.8 14.8 15.6 16 13.8 16 11.3 16 8.8 14.5 7.3 12.2 7.3 10.6 7.3 9.5 8 9 9" />
    </svg>
  );
}

const icons: Record<SocialPlatform, (props: IconProps) => React.JSX.Element> = {
  instagram: InstagramIcon,
  youtube: YoutubeIcon,
  x: XIcon,
  linkedin: LinkedinIcon,
  threads: ThreadsIcon,
};

export function SocialIcon({ platform, ...props }: IconProps & { platform: SocialPlatform }) {
  const Icon = icons[platform];
  return <Icon {...props} />;
}
