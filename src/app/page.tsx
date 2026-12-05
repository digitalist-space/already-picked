import Link from "next/link";
import SeasonalCollection from "@/components/SeasonalCollection";
export const revalidate=3600;
import { isCatalogEnabled } from "@/lib/affiliate";
import { getPublicCuratedCatalog } from "@/lib/curatedCatalog";
import GuideDirectory from "@/components/GuideDirectory";
import FeaturedGuideRotator from "@/components/FeaturedGuideRotator";
import {
  getPublishedLandingPages,
  getQualifyingLandingPageProducts,
} from "@/lib/products";
import { MIN_HOMEPAGE_PRODUCTS } from "@/lib/guideMetadata";

export default async function Home() {
  if (!isCatalogEnabled()) {
    const {guides: entries} = await getPublicCuratedCatalog();
    const guides = entries.map(({page,productCount})=>({page,productCount}));
    return (
      <>
        <section className="home-hero">
          <div className="home-hero-inner">
            <p className="eyebrow">Better picks, less searching</p>
            <h1>Choose the right gift or everyday product.</h1>
            <p className="hero-copy">Make a better buying decision before opening a store. Our guides explain what matters, which options suit different people, and what to check before spending money.</p>
            <div className="hero-actions"><Link className="primary-action" href="/gift-finder">Find a gift</Link><a className="secondary-action" href="#guides">Explore buying guides</a><Link className="secondary-action" href="/products">Browse selected products</Link><Link className="secondary-action" href="/editorial-methodology">How we pick</Link></div>
            <div className="hero-proof"><span>Practical use cases</span><span>Meaningful trade-offs</span><span>Independent buying advice</span></div>
          </div>
        </section>
        <section className="home-directory" id="guides"><GuideDirectory guides={guides} /></section><SeasonalCollection/><section className="home-directory"><div className="directory-heading"><div><p className="eyebrow">Thoughtful combinations</p><h2>Gift bundles</h2></div><Link href="/bundles" className="underline">Explore bundles →</Link></div><p>Combine complementary gift ideas within a spending target.</p></section><section className="home-directory"><div className="directory-heading"><div><p className="eyebrow">Shop smarter</p><h2>Buying research & decision tools</h2></div><Link className="underline" href="/research">Explore articles →</Link></div><p>Learn to compare gifts, choose a game for your group, and avoid paying for features you will not use.</p></section>
      </>
    );
  }
  const pages = await getPublishedLandingPages();
  const guidesWithImages = await Promise.all(
    pages.map(async (page) => {
      const products = await getQualifyingLandingPageProducts(
        page.themeSlug,
        page.affiliateTag,
        page.maxPrice
      );
      const representative =
        products.find((product) => product.featured) || products[0];
      return {
        page,
        productCount: products.length,
        representativeImageUrl: representative?.imageUrl || "",
      };
    })
  );
  const publicGuides = guidesWithImages.filter(
    ({ productCount }) => productCount >= MIN_HOMEPAGE_PRODUCTS
  );
  const featuredGuides = publicGuides.map(
    ({ page, productCount, representativeImageUrl }) => ({
      slug: page.themeSlug,
      title: page.pageTitle,
      category: page.primaryCategory,
      productCount,
      imageUrl: page.heroImageUrl || representativeImageUrl,
    })
  );
  const guides = publicGuides;

  return (
    <>
      <section className="home-hero">
        <div className="home-hero-inner">
          <p className="eyebrow">Clear choices. Less scrolling.</p>
          <h1>Find products worth bringing home.</h1>
          <p className="hero-copy">
            AlreadyPicked turns crowded product searches into practical,
            curated buying guides—so you can compare the right options with
            confidence.
          </p>
          <div className="hero-actions">
            <Link className="primary-action" href="/gift-finder">Find a gift</Link><a className="secondary-action" href="#guides">Explore buying guides</a>
            <Link className="secondary-action" href="/products">
              Browse all products
            </Link>
          </div>
          <div className="hero-proof" aria-label="What AlreadyPicked offers">
            <span>Hand-picked collections</span>
            <span>Side-by-side comparisons</span>
            <span>Clear price and rating filters</span>
          </div>
        </div>
        {featuredGuides.length > 0 && (
          <FeaturedGuideRotator guides={featuredGuides} />
        )}
      </section>

      <section className="trust-strip" aria-labelledby="how-we-pick-title">
        <div className="trust-strip-heading">
          <p className="eyebrow">Editorial standards</p>
          <h2 id="how-we-pick-title">How We Pick</h2>
        </div>
        <div className="trust-rules">
          <div>
            <strong>3.8★+ rating</strong>
            <span>A consistent quality floor</span>
          </div>
          <div>
            <strong>Verified review volume</strong>
            <span>Enough buyer feedback to compare</span>
          </div>
          <div>
            <strong>Strict price caps</strong>
            <span>Every pick stays within the guide budget</span>
          </div>
          <div>
            <strong>Practical attributes</strong>
            <span>Materials, fit, features, and included extras</span>
          </div>
        </div>
      </section>

      <section className="home-directory" id="guides">
        {guides.length ? (
          <GuideDirectory guides={guides} />
        ) : (
          <>
            <div className="directory-intro">
              <p className="eyebrow">Start with what you need</p>
              <h2>Browse by category</h2>
              <p>Choose a topic, then narrow the guides by budget or product type.</p>
            </div>
            <div className="empty-directory">
              <p>Published buying guides will appear here.</p>
              <span>
                Change a landing page&apos;s status to “published” in Google
                Sheets when it is ready.
              </span>
            </div>
          </>
        )}
      </section>
    </>
  );
}
