import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { Section } from "../Layout";
import { DataTable, ItemList, Paragraphs, Rich } from "../site/parts";

/** Cookies: a short page. Its policy in full width, then each cookie as a labelled row. */
export default function CookiesPage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const back = content.ctas[0]?.label ?? strings.calculate;
  return (
    <>
      <SiteHeader config={config} pathname="/cookies/" strings={strings} />
      <main id="main">
        <header className="yp-page-head ss-lines">
          <div className="ss-container">
            <h1>{content.h1}</h1>
            <p className="yp-lead"><Rich text={content.heroText} /></p>
          </div>
        </header>
        {content.sections.map((s) => (
          <Section key={s.id} id={s.id} title={s.title} className={`yp-section yp-cookies yp-${s.id}`}>
            {s.body ? <Paragraphs body={s.body} /> : null}
            {s.items ? <ItemList items={s.items} cards /> : null}
            {s.table ? <DataTable table={s.table} checkedLabel={strings.checkedOn} sourcesNote={strings.sourcesNote} /> : null}
          </Section>
        ))}
        <Section id="calculator-link" title={back} className="yp-section yp-closing">
          <a className="yp-btn yp-btn--primary" href="/#calculator">{back}</a>
        </Section>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
