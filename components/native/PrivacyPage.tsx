import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { Section } from "../Layout";
import { Paragraphs, Rich, SectionIndex } from "../site/parts";
import ContactForm from "../site/ContactForm";

type LegalContent = PageContent & { effectiveDate?: string; updated?: string };

/** Privacy: a reading column beside its section index, so a desktop reader scans the page by title. */
export default function PrivacyPage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const legal = content as LegalContent;
  return (
    <>
      <SiteHeader config={config} pathname="/privacy/" strings={strings} />
      <main id="main">
        <header className="yp-page-head ss-lines">
          <div className="ss-container">
            <h1>{content.h1}</h1>
            <p className="yp-lead"><Rich text={content.heroText} /></p>
          </div>
        </header>
        <div className="ss-container yp-with-index">
          <SectionIndex sections={content.sections} label={strings.onThisPage} />
          <div className="yp-articles">
            {content.sections.map((s) => (
              <Section key={s.id} id={s.id} title={s.title} className="yp-section yp-article">
                <Paragraphs body={s.body} />
                {s.items ? <ul className="yp-items">{s.items.map((it, i) => <li key={i}><strong>{it.title}</strong>{it.body ? <p>{it.body}</p> : null}</li>)}</ul> : null}
              </Section>
            ))}
            <Section id="calculator-link" title={content.ctas[0]?.label ?? strings.calculate} className="yp-section yp-closing">
              <a className="yp-btn yp-btn--primary" href="/#calculator">{content.ctas[0]?.label ?? strings.calculate}</a>
            </Section>
          </div>
        </div>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
