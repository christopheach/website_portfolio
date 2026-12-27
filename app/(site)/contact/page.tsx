import type { Metadata } from "next";

import { getContent } from "@/lib/site-content";
import { JsonLd } from "@/components/seo/json-ld";
import { BookingCalendar } from "@/components/site/booking-calendar";
import { LineLink } from "@/components/site/links";
import { Page } from "@/components/site/page";
import { Rows } from "@/components/site/rows";
import { SplitSection } from "@/components/site/split-section";
import { FitTitle, Tag } from "@/components/site/type";

export async function generateMetadata(): Promise<Metadata> {
  const { booking } = await getContent();
  return { title: booking.eyebrow, description: booking.description, alternates: { canonical: "/contact" } };
}

export default async function ContactPage() {
  const t = await getContent();
  const { site, booking, faq, pages } = t;
  const { contact } = pages;

  return (
    <Page>
      <section className="gutter flex min-h-svh flex-col justify-between gap-16 pt-30 pb-16 tab:pt-46">
        <h1 className="sr-only">{booking.eyebrow}</h1>
        <a href={`mailto:${site.email}`} data-rise className="group relative block">
          <FitTitle as="span" text={site.email} />
          <span aria-hidden className="draw-line absolute inset-x-0 bottom-0 h-[3px]" />
        </a>
        <div className="grid gap-x-6 gap-y-3 tab:grid-cols-8 tab:gap-y-6">
          <Tag className="tab:col-span-2 desk:col-span-1" rise>
            {contact.workWithMe}
          </Tag>
          <div className="max-desk:mb-9 tab:col-span-6 desk:col-span-3">
            <p data-rise className="copy max-w-127">
              {contact.intro}
            </p>
            <p data-rise className="copy mt-10 flex flex-wrap items-baseline gap-x-2 text-mute tab:mt-24">
              {contact.direct}
              <LineLink href={`mailto:${site.email}`} className="text-paper">
                {site.email}
              </LineLink>
            </p>
          </div>
          <div className="grid gap-x-6 gap-y-3 tab:col-span-6 tab:col-start-3 tab:grid-cols-2 tab:gap-y-14 desk:col-span-3 desk:col-start-6 desk:content-start">
            <Tag rise>{contact.basedIn}</Tag>
            <p data-rise className="caps max-tab:mb-9">
              {pages.place}
            </p>
            <Tag rise>{contact.socials}</Tag>
            <ul data-rise className="space-y-3">
              {site.socials.map((social) => (
                <li key={social.href}>
                  <LineLink href={social.href}>{social.label}</LineLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <SplitSection
        id="reserver"
        label={booking.calendar.timezone}
        title={booking.title}
        aside={<BookingCalendar content={booking} site={site} ui={t.ui} />}
        asideClassName="desk:min-h-svh"
      >
        <p data-rise className="copy">
          {booking.description}
        </p>
      </SplitSection>

      <section id={faq.id} className="gutter py-24 tab:py-32">
        <div className="mb-16 grid gap-6 tab:mb-24 tab:grid-cols-[2fr_1fr]">
          <Tag rise>{faq.title}</Tag>
          {faq.description && (
            <p data-rise className="copy">
              {faq.description}
            </p>
          )}
        </div>
        <Rows size="md" rows={faq.items.map((item) => ({ title: item.question, text: item.answer }))} />
      </section>
      <JsonLd dictionary={t} page="contact" />
    </Page>
  );
}
