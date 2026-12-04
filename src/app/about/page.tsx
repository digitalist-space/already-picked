import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "About AlreadyPicked", description: "Why AlreadyPicked exists and what readers can expect.", alternates: { canonical: "/about" } };
export default function AboutPage() {
  return <div className="guide-page"><header className="guide-hero"><div><p className="eyebrow">About us</p><h1>Better picks, less searching.</h1></div></header>
  <section className="guide-about space-y-4"><h2>Why AlreadyPicked exists</h2><p>Shopping results often contain several versions of the same idea, with little explanation of which one fits your life. AlreadyPicked is built to reduce that decision burden. We organize buying choices around budgets, recipient needs and practical trade-offs.</p>
  <h2>What we offer</h2><p>Our guides help you choose a product type, recognize limitations and identify specifications worth checking. The advice is intended to be useful even if you purchase from a different store or decide not to buy at all.</p>
  <h2>What we do not claim</h2><p>We do not claim hands-on testing unless explicitly documented. A high customer rating is not a guarantee of safety or quality, and retailer prices can change.</p>
  <h2>How the site is funded</h2><p>AlreadyPicked may use disclosed affiliate links when a valid affiliate arrangement is in place. Affiliate income does not establish product suitability. Read our <Link className="underline" href="/editorial-methodology">editorial methodology</Link> for details.</p>
  <Link className="underline" href="/#guides">Explore buying guides</Link></section></div>;
}
