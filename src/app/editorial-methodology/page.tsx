import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Editorial Methodology", description: "How AlreadyPicked approaches buying decisions, deduplication, and research limitations.", alternates: { canonical: "/editorial-methodology" } };
export default function MethodologyPage() {
  return <div className="guide-page"><header className="guide-hero"><div><p className="eyebrow">Editorial standards</p><h1>How we choose what belongs in a guide</h1></div></header>
  <section className="guide-about space-y-5">
  <p>We start with the shopper&apos;s decision, not with a list of retailer search results. Each guide explains the needs a product can address, alternatives, practical checks and common reasons to skip a purchase.</p>
  <h2>1. Identify meaningful alternatives</h2><p>Compare distinct form factors or use cases. Similar colors, brand labels or minor variations are not separate recommendations unless they serve a real purpose.</p>
  <h2>2. Respect the budget</h2><p>Where a catalog is available, candidates must meet the guide&apos;s price cap and minimum data requirements at the time of selection. A budget in an editorial title is a shopping target, not a live price guarantee. Check the final price, quantity, shipping and included accessories.</p>
  <h2>3. Remove duplicates</h2><p>The catalog curation system detects repeated listing identifiers, similar titles and image identities, then compares functional attributes. It prefers established alternatives with stronger review confidence and uses price as a tie-breaker for comparable choices. This is a screening method, not proof of product quality.</p>
  <h2>4. Explain trade-offs</h2><p>Every editorial guide compares distinct product types, the shopper each might suit and a limitation. A recommendation should help you rule something out as well as select it. Compatibility, dimensions, safety instructions and included accessories can outweigh ratings.</p>
  <h2>5. Separate research from testing</h2><p>Unless a guide explicitly describes a documented test, the advice is based on general buying criteria and available product information, not physical testing. Curated product references remain available. Unverified retailer photos, prices, ratings and review counts are not displayed; check the retailer for current information. Affiliate links are used only with an active configured tracking ID. We do not represent retailer ratings as our own reviews.</p>
  <h2>6. Revisit and correct</h2><p>Review compatibility, safety and price-sensitive advice whenever the guide changes. Avoid implying that a product remains in stock or within budget without current evidence. Editorial publication dates describe the advice, not retailer data freshness.</p>
  <Link className="underline" href="/#guides">Read our buying guides</Link></section></div>;
}
