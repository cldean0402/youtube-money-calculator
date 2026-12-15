import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { HeroTool, Section, Faq } from "../Layout";
import { DataTable, ItemList, Paragraphs, Rich, Steps } from "../site/parts";
import EarningsTool from "./EarningsTool";

type SectionData = PageContent["sections"][number];
type Media = { src: string; alt: string; credit?: string; sourceUrl?: string };

const mediaOf = (s: SectionData | undefined): Media | undefined =>
  (s as { image?: Media } | undefined)?.image;

/** Home: the tool is the first screen; each section answers the visitor's next question in order. */
export default function HomePage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const strings = uiStringsFor(config.language || "en");
  const byId = (id: string): SectionData | undefined => content.sections.find((s) => s.id === id);
  const how = byId("how-it-works");
  const table = byId("rpm-by-niche");
  const shorts = byId("shorts");
  const partner = byId("partner-program");
  const perVideo = byId("per-video");
  const moves = byId("what-moves-the-rate");
  const limits = byId("limitations");
  const image = mediaOf(shorts);
  return (
    <>
      <SiteHeader config={config} pathname="/" strings={strings} />
      <main id="main">
        <HeroTool className="yp-hero" title={content.h1} lead={<Rich text={content.heroText} />}>
          <EarningsTool strings={strings} />
        </HeroTool>
        {how ? (
          <Section id="how-it-works" title={how.title} lead={how.body}>
            {how.steps ? <Steps steps={how.steps} /> : null}
          </Section>
        ) : null}
        {table ? (
          <Section id="rpm-by-niche" title={table.title} lead={table.body} band>
            {table.items ? <ItemList items={table.items} /> : null}
            {table.table ? <DataTable table={table.table} checkedLabel={strings.checkedOn} sourcesNote={strings.sourcesNote} /> : null}
          </Section>
        ) : null}
        {shorts ? (
          <Section id="shorts" title={shorts.title} lead={shorts.body}>
            {shorts.items ? <ItemList items={shorts.items} /> : null}
            {image ? (
              <figure className="yp-media">
                <img src={image.src} alt={image.alt} loading="lazy" />
                <figcaption>
                  {image.sourceUrl ? (
                    <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">{image.credit}</a>
                  ) : image.credit}
                </figcaption>
              </figure>
            ) : null}
          </Section>
        ) : null}
        {partner ? (
          <Section id="partner-program" title={partner.title} lead={partner.body}>
            {partner.items ? <ItemList items={partner.items} cards /> : null}
          </Section>
        ) : null}
        {perVideo ? (
          <Section id="per-video" title={perVideo.title} lead={perVideo.body}>
            {perVideo.items ? <ItemList items={perVideo.items} /> : null}
            <figure className="yp-example" role="img" aria-label="A technology video with 50,000 long-form views, at 6 to 18 dollars per 1,000 views: a range of 300 to 900 dollars.">
              <div className="yp-example-track" aria-hidden="true"><span style={{ left: "12%", width: "24%" }} /></div>
              <div className="yp-example-scale" aria-hidden="true"><span>$0</span><span>$1,250</span><span>$2,500</span></div>
              <figcaption>50,000 views × $6–$18 per 1,000 = $300–$900 from ads.</figcaption>
            </figure>
          </Section>
        ) : null}
        {moves ? (
          <Section id="what-moves-the-rate" title={moves.title} lead={moves.body}>
            {moves.items ? <ItemList items={moves.items} cards /> : null}
          </Section>
        ) : null}
        {limits ? (
          <Section id="limitations" title={limits.title} lead={limits.body}>
            {limits.items ? <ItemList items={limits.items} cards /> : null}
          </Section>
        ) : null}
        {content.faq?.length ? (
          <Section id="faq" title={strings.faqTitle}>
            <Faq items={content.faq ?? []} />
          </Section>
        ) : null}
        <Section id="try-again" title={strings.estimateAnother} className="yp-closing">
          <p>{strings.closingLine}</p>
          <a className="yp-btn yp-btn--primary" href="#calculator">{strings.estimate}</a>
        </Section>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
