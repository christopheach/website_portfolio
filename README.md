# Studio Cabines — portfolio

Site of Studio Cabines, a Paris-based photographer and filmmaker, in the style of a Framer reference template. Built with
Next.js 16 (App Router), TypeScript, Tailwind CSS v4, GSAP, Lenis, HugeIcons and Postgres (backoffice).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Set `NEXT_PUBLIC_SITE_URL` in production so canonical URLs, Open Graph, the sitemap and JSON-LD use the real domain.

## Pages

| Address | File | Content |
| --- | --- | --- |
| `/` | `app/(site)/page.tsx` | Hero, intro, chosen projects, scrolling line, client logos, journal, call to action |
| `/projets`, `/projets/<slug>` | `app/(site)/projets` | Featured videos first, then the projects of the backoffice (`lib/showcase.ts`) |
| `/a-propos` | `app/(site)/a-propos` | Statement, method, services |
| `/journal`, `/journal/<slug>` | `app/(site)/journal` | Articles of the backoffice; starter articles (`content/journal.ts`) until one is published |
| `/contact` | `app/(site)/contact` | E-mail, booking calendar, FAQ |

The old addresses `/les-secrets-de-loly` and `/projet-personnel` redirect to their project page (`next.config.ts`).

## Where things live

| Path | What it holds |
| --- | --- |
| `content/fr/*.ts` | Default texts, typed by `types/content.ts`. Edits made in the backoffice replace them. |
| `config/media.ts` | Every image and video path. |
| `config/galleries.ts` | Starter photos of the project pages, used until a project has its own in the backoffice. |
| `app/globals.css` | Design tokens and type styles (`display`, `mono`, `caps`, `copy`, `story`), shared by the site and the backoffice. |
| `components/site` | Everything the public pages are made of. |
| `components/admin`, `components/ui` | Backoffice screens and shared form components (shadcn conventions). |

## Motion

- `lib/page-motion.ts`: scroll and entrance animations (GSAP ScrollTrigger). Markup opts in with data attributes:
  `data-rise`, `data-parallax`, `data-marquee`, `data-lit`, `data-wedge`. `components/site/page.tsx` starts and removes them.
- `components/site/page-transitions.tsx`: smooth scrolling (Lenis) and the diagonal wipe between pages (View Transitions;
  browsers without them simply change page).
- Hover effects are CSS, on the `ease-swift` curve.
- Titles that fill the width are SVG sized on the server from the letter widths in `lib/display-type.ts`. Change that table
  if the title font changes.
- With "reduce motion" turned on, content is shown at once, videos stay on their poster and scrolling is native.

## Media files (Zipline)

Photos and videos are not in the repo: they are hosted on Zipline and listed in `config/media-manifest.json`
(key such as `/images/hero.jpg` → Zipline URL). Code uses them through `mediaUrl("/images/hero.jpg")`.

1. Put the file in `media-src/` (git-ignored), e.g. `media-src/images/hero.jpg`.
2. Run `npm run media:upload`. New files are uploaded and added to the manifest; existing ones are skipped.
3. In `config/media.ts`, change `src: placeholder("hero", 1000, 1250)` to `src: mediaUrl("/images/hero.jpg")` and update `alt`.
4. When nothing uses picsum anymore, remove its entries from `images.remotePatterns` in `next.config.ts`.

To replace a file, delete its line from the manifest and run the upload again.

### Background videos

Videos are never uploaded as-is. Put the master in `media-originals/videos/` (git-ignored), then:

1. `npm run media:videos` builds `<name>.mp4` (desktop, 1080p), `<name>-small.mp4` (phones, 720p) and
   `<name>-poster.jpg` in `media-src/videos/`: muted H.264 at 1–2.5 Mbps with faststart (`scripts/optimize-videos.mjs`).
2. `npm run media:upload`.
3. Use `videoAsset("<name>")` (e.g. `<WordBand video={videoAsset("iceman")} … />`).

`components/ui/background-video.tsx` shows the poster, downloads nothing until the video is about to scroll into view,
picks the phone or desktop file, plays it from JS and pauses it off-screen. With reduced motion it keeps the poster.

## Backoffice (`/admin`)

Made to be used without this document: its home page says where to change what. It has the look of the public site.

- **Accueil**: shortcuts, what is still sample content, and a "Je veux changer…" guide.
- **Projets**: add, edit, hide, reorder (drag or arrows) and delete projects, with the year, text and photos of their page.
  A video project takes a YouTube, Vimeo or .mp4 link. Sample projects are shown until at least one is published.
- **Journal**: write articles, with buttons for subtitles (`## `) and quotes (`> `) and a preview.
- **Contenu**: listed by page of the site, every text of the site, the featured videos, services, clients and FAQ (`lib/site-content.ts`).

**Vidéos à la une** take an uploaded file (plays silently in the background) or a YouTube link: the site then shows the
YouTube cover, and the player loads on the project page once the visitor presses play (`lib/video-embed.ts`).

How it works:

- **Images** are uploaded to Zipline (`lib/zipline.ts`) through `app/admin/api/upload/route.ts`, so the Zipline
  token never reaches the browser. Replaced or deleted images are removed from Zipline too.
- **Data** is stored in Postgres (`DATABASE_URL`, `lib/db.ts`, `lib/projects.ts`, `lib/posts.ts`). The schema is in
  `db/schema.sql`. `npm run start` applies it automatically first (`prestart`); run `npm run db:migrate` yourself
  when using `next dev` or another start command. It is safe to re-run.
- **Auth** is a single password (`ADMIN_PASSWORD`) with a signed httpOnly cookie (`lib/auth.ts`, 7 days).
- **Not editable there**: the e-mail address and social links (`content/fr/site.ts`) and the password (environment).
- Public pages are rendered on every visit, never cached, so a saved edit shows at once on every server. Images and
  videos stay cached: a new upload gets a new URL. If the database is unreachable, the last content read is shown.

Copy `.env.example` to `.env.local` and fill in the Zipline, database and admin values.

## Booking

The calendar has no backend: picking a date and time opens a pre-filled email. To use Cal.com or Calendly, replace the
request button in `components/site/booking-calendar.tsx` with their link or embed.
