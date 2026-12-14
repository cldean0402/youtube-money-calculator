// The selling funnel's one delegate (selling-funnel.v1). The build normally writes this file; this tree
// lacked it, so it is implemented from the contract in the plan (owner-accounts.md, "The selling funnel").
// It reports paywall_shown and cta_click from the data-shipsite-paywall / data-shipsite-cta marks; the
// first install on a page wins.
const MOMENTS = ["wait", "limit", "result", "export", "return", "page"];
const eventAliases = Object.freeze({ tool_start: "tool_start", result: "result", paywall_shown: "paywall_shown", cta_click: "cta_click" });

function markOf(el) {
  const card = el && el.closest ? el.closest("[data-shipsite-paywall]") : null;
  const owner = card || el;
  const moment = (owner.getAttribute("data-shipsite-moment") || "").trim();
  const offer = (owner.getAttribute("data-shipsite-offer") || "").trim();
  const variant = (owner.getAttribute("data-shipsite-variant") || "").trim();
  const ctaVariant = el.getAttribute("data-shipsite-variant");
  return {
    moment: MOMENTS.includes(moment) ? moment : "",
    offer_id: /^[a-z0-9][a-z0-9_.-]{0,39}$/.test(offer) ? offer : "",
    variant: variant || (ctaVariant ? ctaVariant.trim() : ""),
  };
}

function installShipsiteFunnel(track, mayReport) {
  if (typeof window === "undefined") return;
  const w = window;
  if (w.__shipsiteFunnelInstalled) return w.__shipsiteFunnelInstalled;
  w.__shipsiteFunnelInstalled = true;
  const canReport = () => (typeof mayReport === "function" ? !!mayReport() : true);
  const seen = new WeakSet();
  const reportShown = (card) => {
    if (seen.has(card) || !canReport()) return;
    const m = markOf(card);
    if (!m.moment) return;
    seen.add(card);
    track("paywall_shown", { moment: m.moment, offer_id: m.offer_id, variant: m.variant });
  };
  const scan = (root) => {
    const scope = root && root.querySelectorAll ? root : w.document;
    if (!scope) return;
    scope.querySelectorAll("[data-shipsite-paywall]").forEach(reportShown);
  };
  const mo = new MutationObserver(() => scan());
  mo.observe(w.document.documentElement, { childList: true, subtree: true });
  scan();
  w.__shipsiteFunnelStop = () => mo.disconnect();
  // cta_click on the press, before navigation; the CTA takes the enclosing paywall's attributes.
  w.document.addEventListener("click", (ev) => {
    const t = ev.target;
    const cta = t && t.closest ? t.closest("[data-shipsite-cta]") : null;
    if (!cta) return;
    const m = markOf(cta);
    if (canReport()) track("cta_click", { moment: m.moment, offer_id: cta.getAttribute("data-product") || m.offer_id, variant: m.variant });
  }, true);
  return w.__shipsiteFunnelStop;
}

export { eventAliases, installShipsiteFunnel };
export default installShipsiteFunnel;
