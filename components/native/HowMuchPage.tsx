import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import LegalPage from "../site/LegalPage";

export default function HowMuchPage({ content, config }: { content: PageContent; config: SiteConfig }) {
  return <LegalPage route="/how-much-does-youtube-pay-per-view/" content={content} config={config} />;
}
