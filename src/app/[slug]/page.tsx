import ShareGuide from "@/components/ShareGuide";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductGrid from "@/components/ProductGrid";
import GuideShopping from "@/components/GuideShopping";
import GuideMagazineIntro from "@/components/GuideMagazineIntro";
import {getMagazineIntro} from "@/lib/guideMagazine";
import GuideTrust from "@/components/GuideTrust";
import {compactIntro} from "@/lib/guideShopping";
import {primaryPicks,GUIDE_INTENT} from "@/lib/giftDiscovery";
import {BUNDLES} from "@/lib/shoppingGrowth";
import { getPublicCuratedCatalog } from "@/lib/curatedCatalog";
import GuideEditorial from "@/components/GuideEditorial";
import RelatedEditorialGuides from "@/components/RelatedEditorialGuides";
import GuideFeedback from "@/components/GuideFeedback";
import {verifiedForIds} from "@/lib/verifiedProductFacts";
import { guideArtwork } from "@/lib/guideArtwork";
import { getGuideEditorial } from "@/lib/guideEditorial";
import { editorialDirectory, getEditorialLandingPage } from "@/lib/editorialDirectory";
import { isCatalogEnabled } from "@/lib/affiliate";
import {
  getCategories,
  getLandingPage,
  getQualifyingLandingPageProducts,
  getPublishedGuideDirectory,
} from "@/lib/products";
import type { LandingPage, Product } from "@/lib/types";
import { MIN_HOMEPAGE_PRODUCTS } from "@/lib/guideMetadata";
import { pluralizedCount } from "@/lib/productPresentation";
import {
  resolveGuideMaxPrice,
} from "@/lib/productQuality";
import { brandedTitle } from "@/lib/site";
import { buildGuideJsonLd, serializeJsonLd } from "@/lib/structuredData";
import { normalizeProductTypeLabel } from "@/lib/categoryTaxonomy";

// Guides are prerendered at build and refreshed hourly. Edits made through
// the admin screen call revalidatePath("/<slug>") and land immediately.
export const revalidate = 3600;

export async function generateStaticParams() {
  if (!isCatalogEnabled()) return editorialDirectory().map(({ page }) => ({ slug: page.themeSlug }));
  const publicPages = await getPublishedGuideDirectory();
  return publicPages
    .filter(({ productCount }) => productCount >= MIN_HOMEPAGE_PRODUCTS)
    .map(({ page }) => ({ slug: page.themeSlug }));
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

function readableList(items: string[]): string {
  if (items.length < 2) return items[0] || "popular products";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}

function productTypes(products: Product[]): string[] {
  // Only `subcategory` holds real product types ("Cleaning Cloths & Towels").
  // `tags` is a pipe-separated keyword list, so reading it here produced
  // sentences like "the collection includes back, essentials, school".
  const counts = new Map<string, number>();

  products.forEach((product) => {
    const value = product.subcategory
      ? normalizeProductTypeLabel(product.subcategory)
      : "";
    if (!value) return;
    counts.set(value, (counts.get(value) || 0) + 1);
  });

  return Array.from(counts)
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([value]) => value.toLowerCase());
}

function buildSeoParagraph(page: LandingPage, products: Product[]): string {
  const count = products.length;
  const types = productTypes(products);
  const prices = products.map((product) => product.price).filter((price) => price > 0);
  const ratings = products
    .map((product) => product.rating)
    .filter((rating) => rating > 0);
  const minimumPrice = prices.length ? Math.min(...prices) : 0;
  const maximumPrice = prices.length ? Math.max(...prices) : 0;
  const averageRating = ratings.length
    ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length
    : 0;
  const title = page.pageHeading || page.pageTitle;
  const isPinkStuff = `${page.themeSlug} ${title}`
    .toLowerCase()
    .includes("pink stuff");

  const opening = isPinkStuff
    ? `Explore ${count} of the best Pink Stuff products for kitchens, bathrooms, and everyday home cleaning.`
    : `Explore our guide to ${title.toLowerCase()}, featuring ${count} carefully selected ${page.primaryCategory.toLowerCase()} products.`;
  const typeCopy = isPinkStuff
    ? " The collection includes cleaning pastes, sprays, creams, and household cleaning accessories."
    : types.length
      ? ` The collection includes ${readableList(types)}.`
      : "";
  const priceCopy =
    minimumPrice && maximumPrice
      ? ` Prices currently range from $${minimumPrice.toFixed(2)} to $${maximumPrice.toFixed(2)}`
      : "";
  const ratingCopy = averageRating
    ? `, with an average customer rating of ${averageRating.toFixed(1)} out of 5`
    : "";

  const needs = isPinkStuff ? "cleaning needs" : "needs";

  return `${opening}${typeCopy}${priceCopy}${ratingCopy}. Compare product uses, prices, ratings, and key details to find the option that best fits your ${needs} and budget.`;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isCatalogEnabled()) {
    const editorial = getEditorialLandingPage(slug);
    return editorial ? { title: { absolute: brandedTitle(editorial.pageTitle) }, description: editorial.metaDescription, alternates: { canonical: `/${slug}` } } : {};
  }
  const page = await getLandingPage(slug);
  if (!page || page.status !== "published") return {};
  const maxPrice = resolveGuideMaxPrice(page.themeSlug, page.maxPrice);
  const qualifying = await getQualifyingLandingPageProducts(slug, page.affiliateTag || undefined, maxPrice);
  if (qualifying.length < MIN_HOMEPAGE_PRODUCTS) return {};

  return {
    title: {
      absolute: brandedTitle(page.seoTitle || page.pageTitle),
    },
    description: page.metaDescription,
    alternates: { canonical: `/${page.themeSlug}` },
    openGraph: {
      title: brandedTitle(page.seoTitle || page.pageTitle),
      description: page.metaDescription,
      type: "article",
      images: page.heroImageUrl ? [page.heroImageUrl] : undefined,
    },
  };
}

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  const editorial = getGuideEditorial(slug);
  if (!isCatalogEnabled()) {
    if (!editorial) notFound();
    const {guides} = await getPublicCuratedCatalog();
    const entry = guides.find(({page})=>page.themeSlug===slug);
    const picks=entry?.picks||[];
    const verified=verifiedForIds(picks.map(p=>p.id));
    const top=primaryPicks(slug,picks);
    const budget=GUIDE_INTENT[slug]?.budget;
    const relevantBundles=BUNDLES.filter(b=>b.parts.some(p=>p.guide===slug));
    const publicationDate=entry?.page.createdDate||getEditorialLandingPage(slug)?.createdDate;
    return (
      <div className="guide-page shopping-guide">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/#guides">Buying guides</Link><span aria-hidden="true">/</span><span>{editorial.title}</span></nav>
        <header className={"guide-hero guide-hero-compact"+(guideArtwork(slug)?"":" no-art")}>
          <div><p className="eyebrow">{editorial.category} buying guide</p><div className="guide-title-row"><h1>{editorial.title}</h1><ShareGuide slug={slug} title={editorial.title}/></div><p className="guide-hero-summary">{compactIntro(editorial.intro)}</p>
          <div className="guide-facts"><span>{picks.length} curated {picks.length===1?"selection":"selections"}</span>{budget!=null&&<span>Target under ${budget}</span>}<span>Independent buying advice</span></div>
          <div className="guide-hero-actions">{top.length>0&&<a href="#primary-picks-heading" className="curated-action curated-action-primary">Explore top picks</a>}{picks.length>0&&<a href="#curated-picks-title" className={top.length?"curated-action curated-action-secondary":"curated-action curated-action-primary"}>All products</a>}<a href="#buying-advice-title" className="magazine-text-link">Buying advice</a></div></div>
          {guideArtwork(slug) && <div className="guide-hero-artwork">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={guideArtwork(slug)} alt="" width={800} height={450} />
          </div>}
        </header>
        <GuideShopping slug={slug} picks={picks} verified={verified} introduction={getMagazineIntro(slug)?<GuideMagazineIntro slug={slug}/>:undefined}>
          <GuideEditorial editorial={editorial} slug={slug} />
          <GuideTrust title={editorial.title} slug={slug} publicationDate={publicationDate} picks={picks} verified={verified}/>
          <RelatedEditorialGuides slug={slug}/>
          {relevantBundles.length>0&&<section className="guide-editorial-panel space-y-3" aria-labelledby="guide-bundles-title"><h2 id="guide-bundles-title">Make it a gift bundle</h2><p className="curated-disclosure">Complementary ideas with planned spending allocations, not live prices.</p>{relevantBundles.map(b=><div key={b.slug}><Link className="underline font-semibold" href={"/bundles#"+b.slug}>{b.title}</Link><p className="text-sm">{b.intro} Target: ${b.budget}.</p></div>)}</section>}
          <GuideFeedback/>
        </GuideShopping>
      </div>
    );
  }
  const page = await getLandingPage(slug);

  if (!page || page.status !== "published") notFound();

  const maxPrice = resolveGuideMaxPrice(page.themeSlug, page.maxPrice);
  const products = await getQualifyingLandingPageProducts(slug, page.affiliateTag || undefined, maxPrice);
  if (products.length < MIN_HOMEPAGE_PRODUCTS) notFound();
  const categories = getCategories(products);
  const aboutCopy = page.aboutCopy || buildSeoParagraph(page, products);
  const relatedGuides = (await getPublishedGuideDirectory())
    .filter(({ page: candidate }) => candidate.themeSlug !== page.themeSlug)
    .filter(({ productCount }) => productCount >= MIN_HOMEPAGE_PRODUCTS)
    .sort((a, b) => {
      const aSameCategory = a.page.primaryCategory === page.primaryCategory;
      const bSameCategory = b.page.primaryCategory === page.primaryCategory;
      return (
        Number(bSameCategory) - Number(aSameCategory) ||
        b.productCount - a.productCount ||
        a.page.pageTitle.localeCompare(b.page.pageTitle)
      );
    })
    .slice(0, 3);

  return (
    <div className="guide-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildGuideJsonLd(page, products)),
        }}
      />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/#guides">{page.primaryCategory}</Link>
        <span aria-hidden="true">/</span>
        <span>{page.pageTitle}</span>
      </nav>

      <header className="guide-hero">
        <div>
          <p className="eyebrow">{page.primaryCategory} buying guide</p>
          <h1>{page.pageHeading || page.pageTitle}</h1>
          {page.introCopy && <p>{page.introCopy}</p>}
          <div className="guide-facts">
            <span>{pluralizedCount(products.length, "product")} compared</span>
            {page.updatedDate && <span>Updated {page.updatedDate}</span>}
          </div>
        </div>
        {page.heroImageUrl && (
          <div className="guide-hero-image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={page.heroImageUrl} alt="" />
          </div>
        )}
        {!page.heroImageUrl && (
          <aside className="guide-hero-copy" aria-labelledby="about-guide">
            <p className="eyebrow">A clearer way to choose</p>
            <h2 id="about-guide">About this guide</h2>
            <p>{aboutCopy}</p>
          </aside>
        )}
      </header>

      {page.heroImageUrl && (
        <section className="guide-about" aria-labelledby="about-guide">
          <p className="eyebrow">A clearer way to choose</p>
          <h2 id="about-guide">About this guide</h2>
          <p>{aboutCopy}</p>
        </section>
      )}

      {editorial && <GuideMagazineIntro slug={slug}/>}
      {editorial && <GuideEditorial editorial={editorial} slug={slug} />}
      <section className="guide-products" aria-labelledby="guide-products-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Compare the shortlist</p>
            <h2 id="guide-products-title">Our selected products</h2>
          </div>
          <p>Filter this guide by price or rating to find your best match.</p>
        </div>

        {products.length === 0 ? (
          <div className="empty-directory">
            <p>No products have been added to this guide yet.</p>
          </div>
        ) : (
          <ProductGrid
            products={products}
            categories={categories}
            enforceQualityByDefault
            guideProductTypesOnly
            enableEditorialBadges
            maxPrice={maxPrice}
            guideDescription={page.introCopy}
          />
        )}
      </section>

      {relatedGuides.length > 0 && (
        <section className="related-guides" aria-labelledby="related-guides-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Keep exploring</p>
              <h2 id="related-guides-title">Related Buying Guides</h2>
            </div>
            <p>More focused shortlists selected with the same editorial standards.</p>
          </div>
          <div className="related-guides-grid">
            {relatedGuides.map(({ page: related, productCount }) => (
              <article className="related-guide-card" key={related.themeSlug}>
                <span>{related.primaryCategory}</span>
                <h3>
                  <Link href={`/${related.themeSlug}`}>{related.pageTitle}</Link>
                </h3>
                <p>{related.introCopy || related.metaDescription}</p>
                <div>
                  <strong>{pluralizedCount(productCount, "product")}</strong>
                  <Link href={`/${related.themeSlug}`}>View guide →</Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
