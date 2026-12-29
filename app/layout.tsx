import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Martian_Mono, Sofia_Sans_Extra_Condensed } from "next/font/google";

import "./globals.css";
import { siteConfig } from "@/config/site";
import { getDictionary } from "@/content";

const sofia = Sofia_Sans_Extra_Condensed({ subsets: ["latin", "latin-ext"], variable: "--font-sofia" });
const martian = Martian_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-martian" });
const hanken = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--font-hanken" });

const { site, ui } = getDictionary();

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  keywords: site.keywords,
  applicationName: site.name,
  authors: [{ name: site.name, url: siteConfig.url }],
  creator: site.name,
  publisher: site.name,
  category: "photography",
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    locale: site.intlLocale.replace("-", "_"),
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    creator: siteConfig.twitterHandle,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={site.locale} className={`${sofia.variable} ${martian.variable} ${hanken.variable} dark`} suppressHydrationWarning>
      <head>
        {/* Lets CSS hide what GSAP will reveal (lib/page-motion.ts); without JS everything stays visible. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-[100] bg-paper px-4 py-2 text-sm font-medium text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          {ui.skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}
