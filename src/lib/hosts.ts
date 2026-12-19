/** Lowercased host without port ("Foo.com:3000" -> "foo.com"). */
export const cleanHost = (h: string | null | undefined) => (h ?? "").toLowerCase().replace(/:\d+$/, "");

/** Bare hostname: labels of letters/digits/hyphens, at least one dot, no scheme/port/path. */
export const DOMAIN_RE = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

/** A cleaned host the proxy may rewrite into /_sites/<host> ("/" or ".." would escape it through URL normalisation). */
export const isValidHost = (host: string) =>
  DOMAIN_RE.test(host) && !(process.env.NODE_ENV === "production" && host.endsWith(".localhost")); // seeded demo domains (*.localhost) are dev-only: in production they would expose the non-featured demos

/** /_sites/<domain> serves only when the request Host is that same, valid domain (the proxy matcher skips dotted paths, so the page re-checks). */
export const servesDomain = (host: string, domainParam: string) => isValidHost(host) && host === decodeURIComponent(domainParam).toLowerCase();

/** The app domain and every subdomain of it can never be claimed as a client custom domain. */
export function isReservedDomain(domain: string, appDomain: string | undefined) {
  const app = cleanHost(appDomain);
  return !!app && (domain === app || domain.endsWith(`.${app}`));
}
