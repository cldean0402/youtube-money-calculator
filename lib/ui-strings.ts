// Every word the site's own code writes for a visitor, by key: chrome, the
// calculator's labels and states, the contact form, and the reading aids.
// Pages pass uiStringsFor(language) to client tools as props; client code
// never imports site config.
const primary = {
  // Chrome
  skipToContent: "Skip to content",
  openMenu: "Open menu",
  footerTitle: "Youtube Money Calculator",

  // Calculator: the paste-a-link path
  toolLabel: "Earnings calculator",
  videoUrlLabel: "YouTube video link",
  videoUrlPlaceholder: "Paste a YouTube video link",
  estimate: "Estimate video",
  estimateNotReady: "Paste a link first",
  exampleLabel: "Try an example video",
  privacyHint: "We read the video's public stats only — views, likes, length. Free, no sign-up.",
  workingLabel: "Reading the video",
  dataFromYouTube: "Data from YouTube",
  rangeLabel: "Estimated earnings range",
  rangeAria: "Estimated earnings from {low} to {high} dollars",
  rangeTo: "to",
  per1k: "That's {low} to {high} per 1,000 views. Actual RPM depends on your audience's countries and monetized views.",
  seeHow: "See how this is worked out",
  scaleZero: "$0",
  viewsUnit: "views",
  formatWordShort: "Short",
  formatWordLong: "long-form",
  metaLikes: "likes",
  goalLabel: "Planning an income goal?",
  goalPlaceholder: "1000",
  goalUnit: "$ a month",
  goalResult: "About {low} views a month at this video's rate.",

  // Calculator: errors and the manual fallback
  errInvalid: "That doesn't look like a YouTube video link. Paste one like https://www.youtube.com/watch?v=… or https://youtu.be/…",
  errGeneric: "We couldn't read that video — it may be private, removed or region-locked. Check the link, or enter your views below.",
  errRateLimited: "Too many automatic lookups from your connection today. Enter your views below — the estimate runs the same.",
  errUnavailable: "Automatic lookups aren't connected right now. Enter your views below — the estimate runs the same.",
  errBlocked: "YouTube blocked the automatic read for that video just now. Enter your views below — the estimate runs the same.",
  errServer: "The lookup didn't answer. Try again, or enter your views below.",
  enterViewsManually: "Enter your views manually",
  viewsLabel: "Views",
  viewsPlaceholder: "50000",
  nicheLabel: "Niche",
  formatLabel: "Format",
  formatLong: "Long-form",
  formatShorts: "Shorts",
  manualViewsError: "Enter your views as a number above zero.",

  // Contact form
  contactFormLabel: "Contact form",
  contactFormTitle: "Write to the owner",
  nameLabel: "Name",
  emailLabel: "Email",
  messageLabel: "Message",
  send: "Send message",
  sending: "Sending…",
  contactSent: "Your message is stored. The owner reads every message and replies by email.",
  contactError: "The message could not be stored. Please try again.",
  contactRateLimited: "Too many messages from your connection today. Please try again tomorrow.",
  contactInvalidName: "Enter your name.",
  contactInvalidEmail: "Enter an email address we can reply to.",
  contactInvalidMessage: "Write a message first.",
  contactPrivacyNote: "Kept only so the owner can read and answer it. Ask for deletion in the same form.",

  // Reading aids and the closing action
  onThisPage: "On this page",
  checkedOn: "Read on",
  sourcesNote: "The links above name the sources.",
  estimateAnother: "Estimate another video",
  closingLine: "Load another video and the same math runs on its own numbers.",
  faqTitle: "Frequently asked questions",
};

export type UiStrings = typeof primary;

export function uiStringsFor(_language: string | undefined): UiStrings {
  return primary;
}
