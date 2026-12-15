import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { HeroTool, Section, Faq } from "../Layout";
import { DataTable, ItemList, Rich, Steps } from "../site/parts";
import EarningsTool from "./EarningsTool";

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

/** Home: the tool is the first screen; each section answers the visitor's next question in order. */
export default function HomePage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const ctas = content.ctas ?? [];
  const primaryCta = ctas.find((c) => c.primary) ?? ctas[0];
  const reportCta = ctas.find((c) => !c.primary);
  return (
    <>
      <SiteHeader config={config} pathname="/" strings={strings} />
      <main id="main">
        <HeroTool className="yp-hero" title={content.h1} intro={<Rich text={content.heroText} />}>
          <EarningsTool strings={strings} />
        </HeroTool>
        {content.sections.map((s) => {
          const image = mediaOf(s);
          return (
            <Section
              key={s.id}
              id={s.id}
              title={s.title}
              lead={s.body ? <Rich text={s.body} /> : undefined}
              band={s.id === "conversion-table"}
            >
              {s.steps || image ? (
                <div className="yp-split">
                  {s.steps ? <Steps steps={s.steps} /> : null}
                  {image ? <MediaFigure image={image} /> : null}
                </div>
              ) : null}
              {s.items ? <ItemList items={s.items} cards={s.id === "earnings-factors"} /> : null}
              {s.table ? (
                <DataTable table={s.table} checkedLabel={strings.checkedOn} sourcesNote={strings.sourcesNote} />
              ) : null}
              {s.id === "faq" && content.faq?.length ? <Faq items={content.faq} /> : null}
            </Section>
          );
        })}
        <Section id="estimate-another" title={strings.estimateAnother} className="yp-closing">
          <p>{strings.closingLine}</p>
          <div className="yp-closing-row">
            {primaryCta ? (
              <a className="yp-btn yp-btn--primary" href="#calculator">
                {primaryCta.label}
              </a>
            ) : null}
            {reportCta ? (
              <a className="yp-quiet-link" href={reportCta.href}>
                {reportCta.label}
              </a>
            ) : null}
          </div>
        </Section>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
