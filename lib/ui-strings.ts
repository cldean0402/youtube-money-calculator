// The words the site's own code writes. Page copy lives in content/*.json.
const primary = {
  skipToContent: "Skip to content",
  openMenu: "Open menu",
  // chrome
  footerTitle: "Youtube Money Calculator",
  // calculator: labels
  toolLabel: "Earnings calculator",
  viewsLabel: "Your monthly views",
  viewsPlaceholder: "e.g. 100000",
  presetsLabel: "Or start from",
  formatLabel: "What you post",
  formatLong: "Long videos",
  formatShorts: "Shorts",
  nicheLabel: "Your niche",
  audienceLabel: "Where your viewers are",
  audienceUS: "Mostly US, UK, Canada and Australia",
  audienceGlobal: "A globally mixed audience",
  goalLabel: "Monthly income goal",
  goalPlaceholder: "e.g. 2000",
  goalHint: "Optional. US dollars a month.",
  // calculator: states
  viewsError: "Enter your monthly views as a number above zero.",
  goalError: "Enter a goal above $0 or leave it empty.",
  calculate: "Calculate my earnings",
  calculateNeedViews: "Enter your views first",
  calculating: "Calculating your range",
  // calculator: result
  resultTitle: "Your estimated earnings",
  aMonth: "a month",
  afterShare: "after YouTube's share; sponsorships not included",
  perDay: "Per day",
  perYear: "Per year",
  perThousand: "Per 1,000 views",
  viewsNeededTitle: "Views for your goal",
  goalNeeded: "{low} to {high} views a month would earn {goal}.",
  goalMore: "That is {more} more than you have now.",
  goalLess: "You already have {more} more than the low end needs.",
  goalFlag: "{goal} goal",
  rangeBarLabel: "Estimated range from {low} to {high} a month. Your {goal} goal sits {where}.",
  goalWithin: "inside this range",
  goalBeyond: "above this range",
  goalBelow: "below this range",
  // contact form
  nameLabel: "Your name",
  emailLabel: "Email for the reply",
  messageLabel: "Your message",
  send: "Send message",
  sending: "Sending your message",
  contactSent: "Your message was sent. Thank you.",
  contactError: "Your message was not sent. Please try again in a moment.",
  contactInvalidEmail: "Enter an email address we can reply to.",
  contactInvalidMessage: "Write a message before sending.",
  contactInvalidName: "Enter your name.",
  contactFormLabel: "Contact form",
  contactFormTitle: "Send a message",
  contactRateLimited: "Several messages were sent from this connection in the last hour. Please try again later.",
  checkedOn: "Read on",
  sourcesNote: "The links above name the sources.",
  onThisPage: "On this page",
  contactPrivacyNote: "Stored only so the owner can read and reply.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

const translations: Record<string, Partial<UiStrings>> = {};

export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}
