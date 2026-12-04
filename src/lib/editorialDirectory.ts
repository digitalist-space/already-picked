import { EDITORIAL_GUIDES, getGuideEditorial } from "./guideEditorial";
import type { LandingPage } from "./types";

// The fourteen routes already published on the public site when this edition
// was authored. Editorial publications are independent of retailer listings.
export function editorialDirectory(): { page: LandingPage; productCount: number }[] {
  return Object.entries(EDITORIAL_GUIDES).map(([themeSlug, editorial]) => ({
    page: {
      themeSlug, pageTitle: editorial.title, seoTitle: editorial.title,
      metaDescription: editorial.intro, pageHeading: editorial.title,
      introCopy: editorial.intro, aboutCopy: editorial.intro,
      primaryCategory: editorial.category, status: "published",
      affiliateTag: "", heroImageUrl: "", createdDate: "2026-12-04",
      updatedDate: "2026-12-04",
    },
    productCount: 0,
  }));
}

export function getEditorialLandingPage(slug: string) {
  return getGuideEditorial(slug) ? editorialDirectory().find(({ page }) => page.themeSlug === slug)?.page : undefined;
}
