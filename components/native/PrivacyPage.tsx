import type { SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";
import LegalPage from "../site/LegalPage";

export default function PrivacyPage({ content, config }: { content: PageContent; config: SiteConfig }) {
  return <LegalPage route="/privacy/" content={content} config={config} />;
}
