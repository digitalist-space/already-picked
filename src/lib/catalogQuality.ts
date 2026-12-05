import type {CuratedPick} from "./curatedPublic.ts";import type {VerifiedProducts} from "./verifiedProductFacts.ts";
export function auditCatalog(guides:{page:{themeSlug:string};picks:CuratedPick[]}[],picks:CuratedPick[],verified:VerifiedProducts,tag:string,now=new Date()){
 const problems:string[]=[];const stale:string[]=[];const missingImages:string[]=[];const missingFacts:string[]=[];
 for(const g of guides){if(!g.picks.length)problems.push(g.page.themeSlug+": empty catalog");if(new Set(g.picks.map(p=>p.id)).size!==g.picks.length)problems.push(g.page.themeSlug+": duplicate identifiers");if(g.picks.length>25)problems.push(g.page.themeSlug+": shortlist over limit");}
 for(const p of picks){try{const u=new URL(p.href);if(u.protocol!=="https:"||!["www.amazon.com","amazon.com"].includes(u.hostname)||u.pathname!=="/dp/"+p.id||u.searchParams.getAll("tag").length>(tag?1:0)||(u.searchParams.get("tag")||"")!==tag||p.paid!==!!tag)problems.push(p.id+": invalid referral link");}catch{problems.push(p.id+": invalid URL");}
 const v=verified[p.id];if(!v?.image)missingImages.push(p.id);if(!Object.keys(v?.facts||{}).length)missingFacts.push(p.id);for(const [k,fact] of Object.entries(v?.facts||{})){const age=(now.getTime()-Date.parse(fact.verifiedOn))/86400000;if(!Number.isFinite(age)||age<0||age>90)stale.push(p.id+": "+k);}if(v?.image&&((now.getTime()-Date.parse(v.image.verifiedOn))/86400000>365))stale.push(p.id+": image rights review");
 }
 return {problems,stale,missingImages,missingFacts,guideCount:guides.length,productCount:picks.length};
}
export function recallCandidates(picks:{id:string;name:string}[],recalls:{RecallNumber?:string;Title?:string;Description?:string;URL?:string;Products?:{Name?:string;Model?:string}[]}[]){
 const stop=new Set(["the","with","for","and","from","pack","set","gift","gifts","product","recall","recalls","small","mini","children","adult","amazon","portable","toy","toys","model","game","games","card","cards"]);
 const words=(v:string)=>new Set(v.toLowerCase().match(/[a-z0-9]{3,}/g)?.filter(x=>!stop.has(x))||[]);
 const result:{id:string;name:string;recall:string;url:string;reason:string}[]=[];
 for(const r of recalls){if(!r.RecallNumber||!r.URL)continue;let u:URL;try{u=new URL(r.URL);if(u.protocol!=="https:"||!["cpsc.gov","www.cpsc.gov"].includes(u.hostname))continue;}catch{continue;}
 const text=[r.Title,r.Description,...(r.Products||[]).map(x=>[x.Name,x.Model].join(" "))].join(" ");const recallWords=words(text);
 for(const p of picks){const tokens=[...words(p.name)];const overlap=tokens.filter(w=>recallWords.has(w));const exact=new RegExp("\\b"+p.id+"\\b","i").test(text);if(exact||(tokens.length>=3&&overlap.length>=3&&overlap.length/tokens.length>=.65))result.push({id:p.id,name:p.name,recall:r.RecallNumber,url:u.href,reason:exact?"Identifier appears in notice":"Text similarity — manual model verification required"});}
 }return result;
}
