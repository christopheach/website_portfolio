import type { FaqContent } from "@/types/content";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Section, SectionDescription, SectionEyebrow, SectionHeader, SectionTitle } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";

export function Faq({ content }: { content: FaqContent }) {
  // Last block: half the usual gap here, half above the footer logo (pt-7/md:pt-10), so the total matches.
  return (
    <Section id={content.id} aria-labelledby={`${content.id}-title`} spacing="stack" className="pb-7 md:pb-10">
      <Reveal>
        <SectionHeader>
          <SectionEyebrow>{content.eyebrow}</SectionEyebrow>
          <SectionTitle id={`${content.id}-title`}>{content.title}</SectionTitle>
          {content.description && <SectionDescription>{content.description}</SectionDescription>}
        </SectionHeader>
      </Reveal>

      <Reveal>
        <Accordion type="single" collapsible className="mx-auto flex max-w-2xl flex-col gap-2.5">
          {content.items.map((item, index) => (
            <AccordionItem key={item.question} value={`faq-${index}`} variant="card">
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </Section>
  );
}
