import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { Section, Faq } from "../Layout";
import { ItemList, Rich } from "../site/parts";
import ContactForm from "../site/ContactForm";

type SectionData = PageContent["sections"][number];
type Media = { src: string; alt: string; credit?: string; sourceUrl?: string };

const mediaOf = (s: SectionData | undefined): Media | undefined =>
  (s as { image?: Media } | undefined)?.image;

function MediaFigure({ image }: { image: Media }) {
  return (
    <figure className="yp-media">
      <img src={image.src} alt={image.alt} loading="lazy" />
      <figcaption>
        {image.sourceUrl ? (
          <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">
            {image.credit}
          </a>
        ) : (
          image.credit
        )}
      </figcaption>
    </figure>
  );
}

/**
 * Contact: the working form is the page's primary surface and lands where the
 * eye falls, with the what-to-write guidance beside it; the remaining sections
 * answer in content order below.
 */
export default function ContactPage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const first = content.sections[0];
  const rest = content.sections.slice(1);
  const send = content.ctas?.find((c) => c.primary) ?? content.ctas?.[0];
  return (
    <>
      <SiteHeader config={config} pathname="/contact/" strings={strings} />
      <main id="main">
        <div className="yp-page-head ss-container">
          <h1>{content.h1}</h1>
          <p className="yp-lead">
            <Rich text={content.heroText} />
          </p>
          {send ? (
            <p className="yp-contact-cta">
              <a className="yp-btn yp-btn--primary" href="#contact-form">
                {send.label}
              </a>
            </p>
          ) : null}
        </div>
        <div className="ss-container yp-contact-body">
          <div className="yp-contact-grid">
            <div className="yp-contact-card" id="contact-form">
              <ContactForm strings={strings} />
            </div>
            {first ? (
              <div className="yp-contact-guidance">
                <h2>{first.title}</h2>
                {first.body ? (
                  <p>
                    <Rich text={first.body} />
                  </p>
                ) : null}
                {first.items ? <ItemList items={first.items} /> : null}
              </div>
            ) : null}
          </div>
        </div>
        {rest.map((s) => {
          const image = mediaOf(s);
          return (
            <Section key={s.id} id={s.id} title={s.title} lead={s.body ? <Rich text={s.body} /> : undefined}>
              {image ? <MediaFigure image={image} /> : null}
              {s.items ? <ItemList items={s.items} /> : null}
            </Section>
          );
        })}
        {content.faq?.length ? (
          <Section id="faq" title={strings.faqTitle}>
            <Faq items={content.faq} />
          </Section>
        ) : null}
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
