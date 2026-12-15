import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "./SiteChrome";
import { Faq } from "../Layout";
import { DataTable, ItemList, Rich } from "./parts";

type SectionData = PageContent["sections"][number];

type Media = { src: string; alt: string; credit?: string; sourceUrl?: string };

const mediaOf = (s: SectionData): Media | undefined =>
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

type Props = {
  route: string;
  content: PageContent;
  config: SiteConfig;
};

/** A calm legal document on the pine field: the page's head, an index, then the sections in content order. */
export default function LegalPage({ route, content, config }: Props) {
  const strings = uiStringsFor(config.language || "en");
  const closings = content.ctas ?? [];
  return (
    <>
      <SiteHeader config={config} pathname={route} strings={strings} />
      <main id="main">
        <div className="yp-page-head ss-container">
          <h1>{content.h1}</h1>
          <p className="yp-lead">
            <Rich text={content.heroText} />
          </p>
        </div>
        <div className="ss-container">
          <div className="yp-with-index">
            <nav className="yp-index" aria-label={strings.onThisPage}>
              <p>{strings.onThisPage}</p>
              {content.sections.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  {s.title}
                </a>
              ))}
              {content.faq?.length ? <a href="#faq">{strings.faqTitle}</a> : null}
            </nav>
            <div className="yp-doc">
              {content.sections.map((s) => {
                const image = mediaOf(s);
                return (
                  <section key={s.id} id={s.id}>
                    <h2>{s.title}</h2>
                    {s.body ? <p><Rich text={s.body} /></p> : null}
                    {s.items ? <ItemList items={s.items} /> : null}
                    {s.table ? (
                      <DataTable table={s.table} checkedLabel={strings.checkedOn} sourcesNote={strings.sourcesNote} />
                    ) : null}
                    {image ? <MediaFigure image={image} /> : null}
                  </section>
                );
              })}
              {content.faq?.length ? (
                <section id="faq">
                  <h2>{strings.faqTitle}</h2>
                  <Faq items={content.faq} />
                </section>
              ) : null}
              {closings.length ? (
                <section className="yp-doc-closing">
                  <ul className="yp-doc-links">
                    {closings.map((c) => (
                      <li key={c.href}>
                        <a href={c.href}>{c.label}</a>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter config={config} strings={strings} />
    </>
  );
}
