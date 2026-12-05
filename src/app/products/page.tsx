import type { Metadata } from "next";
import CuratedCatalog from "@/components/CuratedCatalog";
import {verifiedForIds} from "@/lib/verifiedProductFacts";
import { getPublicCuratedCatalog } from "@/lib/curatedCatalog";
import { isCatalogEnabled } from "@/lib/affiliate";
import ProductGrid from "@/components/ProductGrid";
import { getCategories, getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: { absolute: "Browse All Products | AlreadyPicked" },
  description:
    "Search, filter and compare every product included in AlreadyPicked buying guides.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage() {
  if (!isCatalogEnabled()) {
    const {allPicks} = await getPublicCuratedCatalog();
    return <div className="catalog-page"><div className="catalog-heading"><p className="eyebrow">The curated catalog</p><h1>Browse all products</h1><p>Search and compare selected products from our published buying guides.</p></div><CuratedCatalog picks={allPicks} returnTo="/products" verified={verifiedForIds(allPicks.map(p=>p.id))}/></div>;
  }
  const products = await getProducts();
  const categories = getCategories(products);

  return (
    <div className="catalog-page">
      <div className="catalog-heading">
        <p className="eyebrow">The complete catalog</p>
        <h1>Browse all products</h1>
        <p>
          Search every product from our published buying guides, then filter by
          price, rating or category.
        </p>
      </div>
      <ProductGrid
        products={products}
        categories={categories}
        enforceQualityByDefault
      />
    </div>
  );
}
