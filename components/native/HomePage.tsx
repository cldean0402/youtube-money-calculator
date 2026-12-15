import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { Faq, HeroTool, Section } from "../Layout";
import { DataTable, ItemList, Paragraphs, Rich, Steps } from "../site/parts";
import EarningsTool from "./EarningsTool";

function HomeSection({ s, strings }: { s: PageContent["sections"][number]; strings: ReturnType<typeof uiStringsFor> }) {
  return (
    <>
      {s.body ? <Paragraphs body={s.body} /> : null}
      {s.steps ? <Steps steps={s.steps} /> : null}
      {s.items ? <ItemList items={s.items} /> : null}
      {s.table ? <DataTable table={s.table} checkedLabel={strings.checkedOn} sourcesNote={strings.sourcesNote} /> : null}
    </>
  );
}

export default function HomePage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const toolLink = <a className="yp-btn yp-btn--primary" href="#calculator">{content.sections.find((s) => s.id === "closing")?.title ?? strings.calculate}</a>;
  return (
    <>
      <SiteHeader config={config} pathname="/" strings={strings} />
      <main id="main">
        <HeroTool id="calculator" title={content.h1} lead={<Rich text={content.heroText} />} className="yp-hero">
          <EarningsTool strings={strings} />
        </HeroTool>
        {content.sections.map((s) => s.id === "closing" ? (
          <div className="yp-tail" key={s.id}>
            {content.faq?.length ? <Section id="faq" className="yp-section yp-faq-wrap"><Faq items={content.faq} /></Section> : null}
            <Section id={s.id} title={s.title} className="yp-section yp-closing">
              {s.body ? <Paragraphs body={s.body} /> : null}
              {toolLink}
            </Section>
          </div>
        ) : (
          <Section key={s.id} id={s.id} title={s.title} band={!!s.table} className={`yp-section yp-${s.id}`}>
            <HomeSection s={s} strings={strings} />
          </Section>
        ))}
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
