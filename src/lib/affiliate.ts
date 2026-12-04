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
