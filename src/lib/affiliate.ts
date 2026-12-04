// Server-side configuration. Never trust per-guide Sheet tags or a retired ID.
export function activeAssociateTag(value: string | undefined): string {
  const tag = (value || "").trim().toLowerCase();
  return tag !== "digitalist0d-20" && /^[a-z0-9][a-z0-9-]*-20$/.test(tag) ? tag : "";
}
export function buildAmazonUrl(asin: string, configuredTag?: string): string {
  if (!/^[a-z0-9]{10}$/i.test(asin)) return "#";
  const base = "https://www.amazon.com/dp/" + asin.toUpperCase();
  const tag = activeAssociateTag(configuredTag);
  return tag ? base + "?tag=" + encodeURIComponent(tag) + "&linkCode=ll1" : base;
}
// A new tag alone does not establish rights to display product data.
// Keep this off until an operator has verified the source, license and refresh path.
export function isCatalogEnabled(env: { AMAZON_ASSOCIATE_TAG?: string; AMAZON_CATALOG_VERIFIED?: string } = { AMAZON_ASSOCIATE_TAG: process.env.AMAZON_ASSOCIATE_TAG, AMAZON_CATALOG_VERIFIED: process.env.AMAZON_CATALOG_VERIFIED }): boolean {
  return env.AMAZON_CATALOG_VERIFIED === "true" && Boolean(activeAssociateTag(env.AMAZON_ASSOCIATE_TAG));
}

// Use full, operator-verified SiteStripe URLs, not guessed tags or shortened
// redirect links. This independent text-link path does not require catalog data.
export function editorialShopLinks(
  slug: string,
  config = process.env.AMAZON_EDITORIAL_LINKS_JSON,
  configuredTag = process.env.AMAZON_ASSOCIATE_TAG
): Record<string, string> {
  const result: Record<string, string> = Object.create(null);
  const tag = activeAssociateTag(configuredTag);
  if (!tag || !config) return result;
  try {
    const map: unknown = JSON.parse(config);
    if (!map || typeof map !== "object" || !Object.hasOwn(map, slug)) return result;
    const entries = (map as Record<string, unknown>)[slug];
    if (!entries || typeof entries !== "object" || Array.isArray(entries)) return result;
    for (const [option, value] of Object.entries(entries)) {
      if (typeof value !== "string") continue;
      try {
        const url = new URL(value);
        if (url.protocol !== "https:" || !["www.amazon.com", "amazon.com"].includes(url.hostname) ||
            url.username || url.password || url.port ||
            !(/^\/s\/?$/.test(url.pathname) || /\/(?:dp|gp\/product)\/[a-z0-9]{10}(?:\/|$)/i.test(url.pathname)) ||
            url.searchParams.getAll("tag").length !== 1 ||
            url.searchParams.get("tag") !== tag) continue;
        if (/\/s\/?$/.test(url.pathname) && !url.searchParams.get("k")) continue;
        result[option] = url.toString();
      } catch { /* Reject malformed entries without breaking an editorial page. */ }
    }
  } catch { /* Invalid operator configuration fails closed. */ }
  return result;
}
