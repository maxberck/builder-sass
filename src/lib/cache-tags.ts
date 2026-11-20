/** Cache tag for a published page served on a custom domain. */
export const sitePageTag = (domain: string, slug: string) => `site-page:${domain}${slug}`;
