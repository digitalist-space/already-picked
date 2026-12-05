import {matchesProductAngle} from "./productIdentity.ts";
import {GUIDE_INTENT} from "./giftDiscovery.ts";
import type {CuratedPick} from "./curatedPublic.ts";
export type GuideDecision={id:string;label:string;reason:string;ids:string[];types:string[]};
export function guideDecisions(slug:string,picks:CuratedPick[]):GuideDecision[]{
 if(!Object.hasOwn(GUIDE_INTENT,slug))return [];
 return GUIDE_INTENT[slug].angles.map(([label,pattern,reason],index)=>{
  const matches=picks.filter(p=>p.guides.some(g=>g.slug===slug)&&matchesProductAngle(p,label,pattern));
  return {id:"angle-"+index,label,reason,ids:[...new Set(matches.map(p=>p.id))],types:[...new Set(matches.map(p=>p.type))].sort()};
 });
}
export function filterGuidePicks(picks:CuratedPick[],query:string,type:string,decision?:GuideDecision){
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const ids=decision?new Set(decision.ids):null;
 return picks.filter(p=>(!type||p.type===type)&&(!ids||ids.has(p.id))&&terms.every(t=>[p.name,p.type,p.category,p.useCase,...p.guides.map(g=>g.title)].join(" ").toLowerCase().includes(t)));
}
export function toggleGuideComparison(ids:string[],id:string,allowed:string[]){
 if(!allowed.includes(id))return ids;
 return ids.includes(id)?ids.filter(x=>x!==id):ids.length<4?[...ids,id]:ids;
}
export function compactIntro(text:string){
 const trimmed=text.trim();const first=trimmed.match(/^.*?[.!?](?=\s|$)/)?.[0]||trimmed;
 if(first.length<=180)return first;
 const cutoff=first.slice(0,177).lastIndexOf(" ");
 return first.slice(0,cutoff>80?cutoff:177).trim()+"…";
}
