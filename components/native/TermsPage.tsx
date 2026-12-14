import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { Section } from "../Layout";
import { Paragraphs, Rich, SectionIndex } from "../site/parts";

/** Terms: numbered articles, as a contract reads, with the index beside them. */
export default function TermsPage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const back = content.ctas[0]?.label ?? strings.calculate;
  return (
    <>
      <SiteHeader config={config} pathname="/terms/" strings={strings} />
      <main id="main">
        <header className="yp-page-head yp-page-head--ink ss-lines">
          <div className="ss-container">
            <h1>{content.h1}</h1>
            <p className="yp-lead"><Rich text={content.heroText} /></p>
          </div>
        </header>
        <div className="ss-container yp-with-index">
          <SectionIndex sections={content.sections} label={strings.onThisPage} />
          <div className="yp-articles yp-articles--numbered">
            {content.sections.map((s) => (
              <Section key={s.id} id={s.id} title={s.title} className="yp-section yp-article">
                <Paragraphs body={s.body} />
                {s.items ? <ul className="yp-items">{s.items.map((it, i) => <li key={i}><strong>{it.title}</strong>{it.body ? <p>{it.body}</p> : null}</li>)}</ul> : null}
              </Section>
            ))}
            <Section id="calculator-link" title={back} className="yp-section yp-closing">
              <a className="yp-btn yp-btn--primary" href="/#calculator">{back}</a>
            </Section>
          </div>
        </div>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
