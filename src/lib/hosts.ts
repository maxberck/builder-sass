/** Lowercased host without port ("Foo.com:3000" -> "foo.com"). */
export const cleanHost = (h: string | null | undefined) => (h ?? "").toLowerCase().replace(/:\d+$/, "");

/** The app domain and every subdomain of it can never be claimed as a client custom domain. */
export function isReservedDomain(domain: string, appDomain: string | undefined) {
  const app = cleanHost(appDomain);
  return !!app && (domain === app || domain.endsWith(`.${app}`));
}
