"use client";
import {useState} from "react";import Link from "next/link";
import {recipients,occasions,interests,budgets,findGifts,type GiftCriteria} from "@/lib/giftDiscovery";
import {guideArtwork} from "@/lib/guideArtwork";
import {trackShopEvent} from "@/lib/analytics";
import type {CuratedPick} from "@/lib/curatedPublic";
import ProductRecommendations from "./ProductRecommendations";
export default function GiftFinder({picks}:{picks:CuratedPick[]}){
 const [criteria,setCriteria]=useState<GiftCriteria>({recipient:"Anyone",budget:15,interest:"Anything",occasion:"Any occasion"});
 const [submitted,setSubmitted]=useState<GiftCriteria|null>(null);
 const results=submitted?findGifts(submitted):[];
 function change<K extends keyof GiftCriteria>(key:K,value:GiftCriteria[K]){setCriteria(c=>({...c,[key]:value}));setSubmitted(null);}
 return <div className="space-y-6"><form className="guide-editorial-panel space-y-4" onSubmit={e=>{e.preventDefault();setSubmitted(criteria);trackShopEvent("gift_finder_complete",findGifts(criteria).length);}}>
 <div className="gift-form-grid">{([{key:"recipient",label:"Who is it for?",values:recipients},{key:"interest",label:"What do they enjoy?",values:interests},{key:"occasion",label:"Occasion",values:occasions}] as const).map(({key,label,values})=><label key={key} className="curated-filter">{label}<select className="curated-filter-control" value={criteria[key]} onChange={e=>change(key,e.target.value)}>{values.map(v=><option key={v}>{v}</option>)}</select></label>)}<label className="curated-filter">Budget target<select className="curated-filter-control" value={criteria.budget??""} onChange={e=>change("budget",e.target.value?Number(e.target.value):null)}><option value="">Any budget</option>{budgets.map(b=><option key={b} value={b}>Under ${b}</option>)}</select></label></div>
 <button className="curated-action curated-action-primary" type="submit">Find gifts</button><p className="curated-disclosure">Matches editorial guide budgets, not current product prices. For children, verify exact age guidance and safety warnings.</p></form>
 {submitted&&<ProductRecommendations criteria={submitted} picks={picks}/>}
 {submitted&&<section aria-live="polite" className="space-y-4"><h2 className="text-xl font-semibold">{results.length} matching {results.length===1?"guide":"guides"}</h2>{!results.length?<p>No guides meet every choice. Try a different occasion, interest or budget.</p>:<div className="guide-grid">{results.map(g=><article className="guide-card" key={g.slug}><Link href={"/"+g.slug} className="guide-card-media" onClick={()=>trackShopEvent("guide_open")} aria-label={g.title}>{/* eslint-disable-next-line @next/next/no-img-element */}
<img className="guide-editorial-art" src={guideArtwork(g.slug)} alt="" /></Link><div className="guide-card-body"><h3><Link href={"/"+g.slug} onClick={()=>trackShopEvent("guide_open")}>{g.title}</Link></h3><p>{g.description}</p><div className="guide-card-footer"><span>{g.budget===null?"No fixed budget":"Target under $"+g.budget}</span><Link href={"/"+g.slug} onClick={()=>trackShopEvent("guide_open")}>Explore guide →</Link></div></div></article>)}</div>}</section>}</div>;
}
