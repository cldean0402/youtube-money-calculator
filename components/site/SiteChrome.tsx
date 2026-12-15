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
      <circle cx="14" cy="15" r="10.5" stroke="#F0A41C" strokeWidth="3.5" />
      <rect x="15.4" y="13.5" width="8.2" height="3" rx="1.5" fill="#F0A41C" />
      <path d="M7 15h4.4" stroke="#F0A41C" strokeWidth="2" strokeLinecap="round" />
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
        <div key={g.title}>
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
