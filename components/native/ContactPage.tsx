import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { Section } from "../Layout";
import { ItemList, Paragraphs, Rich } from "../site/parts";
import ContactForm from "../site/ContactForm";

/** Contact: what to send and the form share the first screen; the form sits where the eye lands. */
export default function ContactPage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const first = content.sections[0];
  const rest = content.sections.slice(1);
  return (
    <>
      <SiteHeader config={config} pathname="/contact/" strings={strings} />
      <main id="main">
        <header className="yp-contact-head ss-lines">
          <div className="ss-container yp-contact-grid">
            <div className="yp-contact-intro">
              <h1>{content.h1}</h1>
              <p className="yp-lead"><Rich text={content.heroText} /></p>
              {first ? (
                <div className="yp-contact-first">
                  <h2>{first.title}</h2>
                  {first.body ? <Paragraphs body={first.body} /> : null}
                  {first.items ? <ItemList items={first.items} /> : null}
                </div>
              ) : null}
            </div>
            <div className="yp-contact-card">
              <ContactForm strings={strings} />
            </div>
          </div>
        </header>
        {rest.map((s) => (
          <Section key={s.id} id={s.id} title={s.title} className="yp-section">
            {s.body ? <Paragraphs body={s.body} /> : null}
            {s.items ? <ItemList items={s.items} /> : null}
          </Section>
        ))}
        <Section id="calculator-link" title={content.ctas[0]?.label ?? strings.calculate} className="yp-section yp-closing">
          <a className="yp-btn yp-btn--primary" href="/#calculator">{content.ctas[0]?.label ?? strings.calculate}</a>
        </Section>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
