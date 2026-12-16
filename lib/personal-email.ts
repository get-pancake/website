import { PANCAKE_DOMAINS } from "@/lib/site-config.mjs";

/**
 * Personal email providers, refused on /demo (François, 2026-09-21: "Make it
 * so that it's impossible to book a meeting with a personal email address,
 * has to be professionnal"). Browser-safe: lib/demo-request.ts checks it in
 * the form, in the voice agent's browser tool and in /api/demo-request, so
 * a personal address never reaches the calendar.
 *
 * Free and consumer ISP mailboxes only, never a company's own domain.
 * Calendly itself does not filter (François, 2026-09-21: "having the blocker
 * on the website is enough"): its booking page and the routing form linked
 * from Loops emails still accept any address.
 */

/** Exact domains. */
const PERSONAL_EMAIL_DOMAINS: ReadonlySet<string> = new Set([
  // Global webmail
  "gmail.com",
  "googlemail.com",
  "ymail.com",
  "rocketmail.com",
  "msn.com",
  "passport.com",
  "live.com",
  "live.fr",
  "live.co.uk",
  "live.de",
  "live.it",
  "live.nl",
  "live.be",
  "live.ca",
  "live.com.au",
  "icloud.com",
  "me.com",
  "mac.com",
  "aol.com",
  "aim.com",
  "proton.me",
  "protonmail.com",
  "protonmail.ch",
  "pm.me",
  "web.de",
  "mail.com",
  "email.com",
  "usa.com",
  "zoho.com",
  "zohomail.com",
  "ya.ru",
  "mail.ru",
  "inbox.ru",
  "bk.ru",
  "list.ru",
  "rambler.ru",
  "hey.com",
  "fastmail.com",
  "fastmail.fm",
  "tutanota.com",
  "tutanota.de",
  "tuta.io",
  "tuta.com",
  "duck.com",
  "hushmail.com",
  "lycos.com",
  "qq.com",
  "163.com",
  "126.com",
  "yeah.net",
  "sina.com",
  "naver.com",
  "daum.net",
  "hanmail.net",
  "rediffmail.com",
  // France
  "free.fr",
  "orange.fr",
  "wanadoo.fr",
  "laposte.net",
  "sfr.fr",
  "neuf.fr",
  "bbox.fr",
  "numericable.fr",
  "aliceadsl.fr",
  "club-internet.fr",
  // UK
  "btinternet.com",
  "sky.com",
  "virginmedia.com",
  "ntlworld.com",
  "talktalk.net",
  // Italy, Germany
  "libero.it",
  "virgilio.it",
  "alice.it",
  "tiscali.it",
  "t-online.de",
  "freenet.de",
  "arcor.de",
  // North America, Australia
  "comcast.net",
  "verizon.net",
  "att.net",
  "sbcglobal.net",
  "bellsouth.net",
  "cox.net",
  "charter.net",
  "earthlink.net",
  "shaw.ca",
  "rogers.com",
  "sympatico.ca",
  "bigpond.com",
  "optusnet.com.au",
  // Elsewhere
  "seznam.cz",
  "wp.pl",
  "o2.pl",
  "interia.pl",
  "ukr.net",
  "uol.com.br",
  "bol.com.br",
  "terra.com.br",
]);

/** Providers with one domain per country: yahoo.fr, hotmail.co.uk, outlook.com.br… */
const PERSONAL_EMAIL_FAMILIES = /^(?:yahoo|hotmail|outlook|gmx|yandex)\.(?:[a-z]{2,3})(?:\.[a-z]{2})?$/;

/**
 * What /demo takes as an address: a plain mailbox at a
 * host name. The team reads it in an alert (lib/demo-alert.ts), so none of the
 * characters a link needs may stand in it: "https://host/page?@acme.com" is
 * refused. A RegExp object: tsc reads a /…/u literal as ES5.
 */
const ADDRESS = new RegExp("^[\\w.%+'&-]+@[\\p{L}\\p{N}.-]+\\.[\\p{L}\\p{N}-]{2,}$", "u");

/** True for a plain email address. Pure; check the length first. */
export function isEmailAddress(value: string): boolean {
  return ADDRESS.test(value);
}

/** True when the address is at a personal email provider. Takes any string; pure. */
export function isPersonalEmail(email: string): boolean {
  const at = email.lastIndexOf("@");
  if (at < 0) return false;
  const domain = email
    .slice(at + 1)
    .trim()
    .toLowerCase()
    .replace(/\.$/, "");
  return PERSONAL_EMAIL_DOMAINS.has(domain) || PERSONAL_EMAIL_FAMILIES.test(domain);
}

/**
 * True for a team address (pancake.ai, getpancake.ai): a test. /demo's routes
 * answer it as usual but write nothing to the review queue or the CRM. Pure.
 */
export function isTeamEmail(email: string): boolean {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return PANCAKE_DOMAINS.some((own) => domain === own || domain.endsWith(`.${own}`));
}
