"use client";

import { usePathname } from "next/navigation";
import type { SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";
import { Footer, Header } from "../Layout";

type Props = {
  config: SiteConfig;
  /** Accepted for callers that know the route; the nav reads the router's pathname itself. */
  currentPath?: string;
  pathname?: string;
  strings?: ReturnType<typeof uiStringsFor>;
};

const isCurrent = (href: string, pathname?: string) => {
  if (href === "/") return pathname === "/" || pathname === undefined;
  return Boolean(pathname) && (pathname === href || pathname === href.replace(/\/$/, ""));
};

export function BrandMark({ src }: { src?: string }) {
  if (src) return <img src={src} alt="" width="30" height="30" />;
  return (
    <svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30" fill="none">
      <rect x="1" y="1" width="28" height="28" rx="7" fill="#0e5a3a" />
      <path d="M12 9.5v11l9-5.5-9-5.5z" fill="#f4b41a" />
    </svg>
  );
}

/** One row: brand, the links close together, the menu on a phone. */
export function SiteHeader({ config, currentPath, strings: given }: Props) {
  const strings = given ?? uiStringsFor(config.language);
  const pathname = usePathname() ?? currentPath;
  const links = (config.nav ?? []);
  return (
    <>
      <a className="yp-skip" href="#main">{strings.skipToContent}</a>
      <Header
        className="yp-header"
        brand={
          <a className="yp-brand" href="/" aria-label={`${config.brandName} home`}>
            <BrandMark src={config.brandLogo ?? undefined} />
            <span>{config.brandName}</span>
          </a>
        }
        links={links.map((l) => (
          <a key={l.href} href={l.href} aria-current={isCurrent(l.href, pathname) ? "page" : undefined}>{l.label}</a>
        ))}
        menuLabel={strings.openMenu}
      />
    </>
  );
}

/** Groups of links to every page, then the small print. */
export function SiteFooter({ config }: Props) {
  const strings = uiStringsFor(config.language);
  const groups = config.footerGroups ?? [];
  return (
    <Footer className="yp-footer" smallprint={<span>{config.footerNote}</span>}>
      <div className="yp-footer-brand">
        <a className="yp-brand" href="/">
          <BrandMark src={config.brandLogo ?? undefined} />
          <span>{strings.footerTitle}</span>
        </a>
        <p>{config.description}</p>
      </div>
      {groups.map((g) => (
        <div className="yp-footer-col" key={g.title}>
          <h2>{g.title}</h2>
          <ul>
            {g.links.map((l) => (
              <li key={l.href}><a href={l.href}>{l.label}</a></li>
            ))}
          </ul>
        </div>
      ))}
    </Footer>
  );
}
