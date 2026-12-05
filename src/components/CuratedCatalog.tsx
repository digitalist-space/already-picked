"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { CuratedPick } from "@/lib/curatedPublic";
import type {VerifiedProducts,VerifiedProduct} from "@/lib/verifiedProductFacts";
import {SaveGiftButton} from "@/components/SavedGifts";
import {trackShopEvent} from "@/lib/analytics";

export function CuratedShopLink({pick,checkPrice=false}: {pick:CuratedPick;checkPrice?:boolean}) {
  return <a href={pick.href} target="_blank" rel={pick.paid ? "nofollow sponsored noopener" : "nofollow noopener"} referrerPolicy="strict-origin-when-cross-origin" className="curated-action curated-action-primary" onClick={()=>trackShopEvent("retailer_click")}>{checkPrice?"Check price on Amazon":"View on Amazon"}{pick.paid ? " (paid link)" : ""}</a>;
}
export function CuratedDisclosure({picks}: {picks:CuratedPick[]}) {
  return <div className="curated-disclosure">
    <p>These are selected product references, not live price or stock listings. Confirm the current price, availability, dimensions and suitability on the retailer page before buying. Only independently authorized photos and verified attributes are shown where available; live prices and ratings are not displayed here.</p>
    {picks.some((pick)=>pick.paid) && <p><strong>Affiliate disclosure:</strong> As an Amazon Associate, I earn from qualifying purchases. Links marked as paid may earn us a commission.</p>}
  </div>;
}
export function CuratedProductCard({pick,evidence,label,reason,selected,disabled,onCompare}:{pick:CuratedPick;evidence?:VerifiedProduct;label?:string;reason?:string;selected:boolean;disabled:boolean;onCompare:()=>void}){
 const facts=Object.entries(evidence?.facts||{});
 return <article className="curated-pick-card shopping-product-card">
 {evidence?.image&&<figure className="verified-product-image">
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img src={evidence.image.path} alt={pick.name} loading="lazy" width={320} height={160}/><figcaption className="curated-pick-reference">{evidence.image.credit}</figcaption></figure>}
 <p className="curated-pick-type">{label||pick.type}</p><h3 className="font-semibold leading-snug">{pick.name}</h3><p className="text-sm">{reason||"Selection focus: "+pick.useCase}</p>
 {label&&<p className="curated-pick-reference">{pick.type}</p>}
 {facts.length>0&&<dl className="space-y-2 text-sm">{facts.slice(0,3).map(([key,fact])=><div key={key}><dt className="font-semibold inline">{key}: </dt><dd className="inline">{fact.value} <a href={fact.source} className="underline text-xs" target="_blank" rel="noopener" aria-label={key+" source, verified "+fact.verifiedOn}>Source</a><span className="curated-pick-reference block">Verified <time dateTime={fact.verifiedOn}>{fact.verifiedOn}</time></span></dd></div>)}</dl>}
 <details className="product-detail"><summary>Product details &amp; checks</summary><div className="space-y-2 mt-2"><p>Listing reference: {pick.id}</p><p>Confirm the exact variant, suitability, current price and availability before ordering.</p>{!facts.length&&<p>No independently verified specifications are recorded yet.</p>}{facts.slice(3).map(([key,fact])=><p key={key}>{key}: {fact.value} <a className="underline" href={fact.source} target="_blank" rel="noopener">Source · {fact.verifiedOn}</a></p>)}</div></details>
 <div className="shopping-product-actions"><CuratedShopLink pick={pick} checkPrice/><div className="shopping-secondary-actions"><SaveGiftButton id={pick.id}/><button type="button" aria-pressed={selected} disabled={disabled} onClick={onCompare} className="curated-action curated-action-secondary">{selected?"Remove from compare":"Add to compare"}</button></div></div>
 </article>;
}
export default function CuratedCatalog({picks,returnTo,verified={}}: {picks:CuratedPick[];returnTo:string;verified?:VerifiedProducts}) {
  const [query,setQuery] = useState("");
  const [type,setType] = useState("");
  const [selected,setSelected] = useState<string[]>([]);
  const types = useMemo(()=>[...new Set(picks.map(p=>p.type))].sort(),[picks]);
  const visible = useMemo(()=>picks.filter(p=>(!type || p.type===type) && [p.name,p.type,p.category,p.useCase,...p.guides.map(g=>g.title)].join(" ").toLowerCase().includes(query.trim().toLowerCase())),[picks,type,query]);
  const compareUrl = "/compare?" + new URLSearchParams({ids:selected.join(","),returnTo}).toString();
  if (!picks.length) return <p>Selected products are temporarily unavailable for this guide. The buying advice remains available.</p>;
  return <div className="space-y-5">
    <CuratedDisclosure picks={picks}/>
    <div className="curated-filters">
      <label className="curated-filter">Search picks<input type="search" value={query} onChange={e=>setQuery(e.target.value)} className="curated-filter-control" placeholder="Search product or type"/></label>
      <label className="curated-filter">Product type<select value={type} onChange={e=>setType(e.target.value)} className="curated-filter-control"><option value="">All types</option>{types.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p aria-live="polite" className="text-sm">{visible.length} of {picks.length} selected products · {selected.length}/4 chosen to compare</p>
      <div className="flex items-center gap-3">{selected.length>0 && <button type="button" className="text-sm underline" onClick={()=>setSelected([])}>Clear selection</button>}{selected.length>=2 && <Link className="curated-action curated-action-primary" href={compareUrl} onClick={()=>trackShopEvent("compare_open",selected.length)}>Compare {selected.length} products</Link>}</div>
    </div>
    <div className="curated-pick-grid">
      {visible.map(pick=><CuratedProductCard key={pick.id} pick={pick} evidence={verified[pick.id]} selected={selected.includes(pick.id)} disabled={selected.length>=4&&!selected.includes(pick.id)} onCompare={()=>setSelected(old=>old.includes(pick.id)?old.filter(id=>id!==pick.id):old.length<4?[...old,pick.id]:old)}/>)}
    </div>
    {visible.length===0 && <p>No selected products match these filters.</p>}
    {selected.length>=2 && <Link className="curated-action curated-action-primary" href={compareUrl} onClick={()=>trackShopEvent("compare_open",selected.length)}>Compare {selected.length} selected products</Link>}
  </div>;
}
