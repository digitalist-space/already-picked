import Link from "next/link";
import {editorialEdition} from "@/lib/editorialEdition";
import {EDITORIAL_GUIDES} from "@/lib/guideEditorial";
import {getMagazineIntro} from "@/lib/guideMagazine";
import {guideArtwork} from "@/lib/guideArtwork";
import {BUNDLES} from "@/lib/shoppingGrowth";
import {RESEARCH} from "@/lib/researchArticles";

export default function EditorialFrontPage(){
 const edition=editorialEdition(new Date());const lead=EDITORIAL_GUIDES[edition.lead];const art=guideArtwork(edition.lead);
 const supporting=edition.slugs.filter(s=>s!==edition.lead);
 const articles=["thoughtful-gifts-small-budget","what-not-to-buy-coworkers","avoid-gift-clutter"].filter(s=>Object.hasOwn(RESEARCH,s));
 return <>
 <section className="magazine-front" aria-labelledby="edition-title">
  <div className="magazine-masthead"><span>AlreadyPicked</span><p>Thoughtful gifts. Smaller budgets. Better decisions.</p></div>
  <div className="magazine-lead"><div className="magazine-lead-copy"><p className="eyebrow">{edition.label}</p><h1 id="edition-title">{edition.headline}</h1><p>{edition.deck}</p><div className="magazine-lead-actions"><Link className="primary-action" href="/gift-finder">Find a gift</Link><a className="magazine-text-link" href="#guides">Browse all guides</a></div></div>
  <Link className="magazine-lead-story" href={"/"+edition.lead} aria-label={lead.title}>{art&&
    /* eslint-disable-next-line @next/next/no-img-element */
    <img src={art} alt="" width={800} height={450} fetchPriority="high"/>}<div><span className="eyebrow">Editor&apos;s selection</span><h2>{getMagazineIntro(edition.lead)?.headline||lead.title}</h2><p>{lead.title}</p><span className="magazine-text-link">Read the guide <span aria-hidden="true">→</span></span></div></Link></div>
  <div className="magazine-season-stories">{supporting.map(slug=>{const guide=EDITORIAL_GUIDES[slug];return <article key={slug} className="magazine-story"><Link href={"/"+slug} aria-label={guide.title}>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={guideArtwork(slug)} alt="" width={800} height={450} loading="lazy"/></Link><div><p className="eyebrow">{guide.category}</p><h2><Link href={"/"+slug}>{getMagazineIntro(slug)?.headline||guide.title}</Link></h2><p>{guide.title}</p></div></article>;})}</div>
 </section>
 <section className="magazine-browse-strip" aria-label="Shopping tools"><Link href="/gift-finder">Find a gift <span aria-hidden="true">→</span></Link><Link href="/bundles">Gift bundles <span aria-hidden="true">→</span></Link><Link href="/products">Browse products <span aria-hidden="true">→</span></Link><Link href="/editorial-methodology">How we choose <span aria-hidden="true">→</span></Link></section>
 <section className="magazine-block" aria-labelledby="front-bundles-title"><div className="magazine-section-heading"><div><p className="eyebrow">Better together</p><h2 id="front-bundles-title">A little more thought in every gift</h2></div><Link href="/bundles" className="magazine-text-link">All gift bundles →</Link></div><div className="magazine-bundles">{BUNDLES.map(b=><article key={b.slug}><Link href={"/bundles#"+b.slug} aria-label={b.title}>
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img src={"/bundle-art/"+b.slug+".svg"} alt="" width={800} height={450} loading="lazy"/></Link><h3><Link href={"/bundles#"+b.slug}>{b.title}</Link></h3><p>{b.intro}</p><span className="curated-pick-reference">Spending target: ${b.budget}</span></article>)}</div></section>
 <section className="magazine-block" aria-labelledby="front-research-title"><div className="magazine-section-heading"><div><p className="eyebrow">The reading room</p><h2 id="front-research-title">A better way to shop</h2></div><Link href="/research" className="magazine-text-link">All articles →</Link></div><div className="magazine-research">{articles.map(slug=>{const a=RESEARCH[slug];return <article key={slug}><h3><Link href={"/research/"+slug}>{a.title}</Link></h3><p>{a.summary}</p></article>;})}</div></section>
 </>;
}
