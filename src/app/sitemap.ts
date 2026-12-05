import type { MetadataRoute } from "next";
import {RESEARCH} from "@/lib/researchArticles";
import { isCatalogEnabled } from "@/lib/affiliate";
import { editorialDirectory } from "@/lib/editorialDirectory";
import {
  getPublishedLandingPages,
  getQualifyingLandingPageProducts,
} from "@/lib/products";
import { SITE_URL } from "@/lib/site";
import { MIN_HOMEPAGE_PRODUCTS } from "@/lib/guideMetadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const editorialPages = ["/about", "/editorial-methodology", "/privacy", "/gift-finder", "/research", "/bundles", "/newsletter"].map((path) => ({ url: SITE_URL + path, changeFrequency: "monthly" as const }));
  const researchPages = Object.entries(RESEARCH).map(([slug,a])=>({url:SITE_URL+"/research/"+slug,lastModified:a.date,changeFrequency:"monthly" as const}));
  if (!isCatalogEnabled()) return [{ url: SITE_URL, changeFrequency: "weekly" }, { url: SITE_URL + "/products", changeFrequency: "weekly" }, ...editorialPages, ...researchPages, ...editorialDirectory().map(({ page }) => ({ url: SITE_URL + "/" + page.themeSlug, lastModified: page.updatedDate, changeFrequency: "monthly" as const }))];
  const guides = await getPublishedLandingPages();
  const publicGuides = (
    await Promise.all(
      guides.map(async (guide) => ({
        guide,
        productCount: (
          await getQualifyingLandingPageProducts(
            guide.themeSlug,
            guide.affiliateTag || undefined,
            guide.maxPrice
          )
        ).length,
      }))
    )
  )
    .filter(({ productCount }) => productCount >= MIN_HOMEPAGE_PRODUCTS)
    .map(({ guide }) => guide);

  return [
    ...editorialPages, ...researchPages,
    {
      url: SITE_URL,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/products`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...publicGuides.map((guide) => ({
      url: `${SITE_URL}/${guide.themeSlug}`,
      lastModified: guide.updatedDate || guide.createdDate || undefined,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
