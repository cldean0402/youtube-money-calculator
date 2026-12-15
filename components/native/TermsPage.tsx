import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import LegalPage from "../site/LegalPage";

export default function TermsPage({ content, config }: { content: PageContent; config: SiteConfig }) {
  return <LegalPage route="/terms/" content={content} config={config} />;
}
