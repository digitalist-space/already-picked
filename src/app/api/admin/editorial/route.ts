import {authorizedAdmin} from "@/lib/adminAccess";
import {getPublicCuratedCatalog} from "@/lib/curatedCatalog";
import {EDITORIAL_GUIDES} from "@/lib/guideEditorial";
import {GUIDE_INTENT,primaryPicks} from "@/lib/giftDiscovery";
import {RESEARCH} from "@/lib/researchArticles";
import {verifiedForIds} from "@/lib/verifiedProductFacts";
import {activeAssociateTag} from "@/lib/affiliate";
import {validateOverride,type EditorialOverride} from "@/lib/editorialDraft";
import {randomUUID} from "node:crypto";
const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
function response(data:unknown,status=200){return Response.json(data,{status,headers});}
export async function POST(req:Request){
 const origin=req.headers.get("origin");if(origin&&origin!==new URL(req.url).origin)return response({error:"Cross-origin request denied"},403);
 if(!authorizedAdmin(req.headers.get("x-admin-key")))return response({error:"Invalid admin credentials or admin key is not configured"},401);
 const body=await req.json().catch(()=>null);if(!body||typeof body!=="object")return response({error:"Invalid request"},400);
 if(body.action==="read"){
 const {guides,allPicks,reports}=await getPublicCuratedCatalog();const verified=verifiedForIds(allPicks.map(p=>p.id));
 return response({guides:guides.map(g=>({slug:g.page.themeSlug,title:g.page.pageTitle,count:g.productCount,curation:reports[g.page.themeSlug]||null,featured:primaryPicks(g.page.themeSlug,g.picks).length,editorial:EDITORIAL_GUIDES[g.page.themeSlug],intent:GUIDE_INTENT[g.page.themeSlug],missingImages:g.picks.filter(p=>!verified[p.id]?.image).length,missingFacts:g.picks.filter(p=>!Object.keys(verified[p.id]?.facts||{}).length).length})),articles:Object.keys(RESEARCH).length,products:allPicks.length,verified:Object.values(verified).filter(x=>Object.keys(x.facts).length>0).length,images:Object.values(verified).filter(x=>x.image).length,affiliate:!!activeAssociateTag(process.env.AMAZON_ASSOCIATE_TAG),canPublish:!!process.env.ALREADYPICKED_EDITORIAL_GITHUB_TOKEN});
 }
 if(body.action!=="publish"||typeof body.slug!=="string"||!Object.hasOwn(EDITORIAL_GUIDES,body.slug))return response({error:"Unknown action or guide"},400);
 let draft:EditorialOverride;try{draft=validateOverride(body.draft);}catch(e){return response({error:e instanceof Error?e.message:"Invalid draft"},400);}
 if(draft.budget!==undefined&&draft.budget!==GUIDE_INTENT[body.slug].budget)return response({error:"Budget must agree with the existing guide title and catalog cap."},400);
 const token=process.env.ALREADYPICKED_EDITORIAL_GITHUB_TOKEN;if(!token)return response({error:"GitHub publication token not configured. Export your draft for review instead."},503);
 // Never write to main. Create a narrowly scoped review branch and PR.
 const api="https://api.github.com/repos/digitalist-space/already-picked";
 async function call(path:string,method="GET",payload?:unknown){const r=await fetch(api+path,{method,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},body:payload===undefined?undefined:JSON.stringify(payload),cache:"no-store"});if(!r.ok)throw Error("GitHub operation failed ("+r.status+")");return r.json();}
 try{const main=await call("/git/ref/heads/main");const file=await call("/contents/data/editorial-overrides.json?ref="+encodeURIComponent(main.object.sha));const current=JSON.parse(Buffer.from(file.content,"base64").toString("utf8"));const next={...current,[body.slug]:{...current[body.slug],...draft}};const branch="editorial/admin-"+randomUUID();await call("/git/refs","POST",{ref:"refs/heads/"+branch,sha:main.object.sha});await call("/contents/data/editorial-overrides.json","PUT",{message:"Review editorial update for "+body.slug,content:Buffer.from(JSON.stringify(next,null,2)+"\n").toString("base64"),sha:file.sha,branch});const pr=await call("/pulls","POST",{title:"Editorial update: "+body.slug,head:branch,base:"main",body:"Draft submitted from the authenticated editorial dashboard. Review sources, suitability and CI before merging."});return response({url:pr.html_url});}catch{return response({error:"GitHub draft publication failed; check token permissions and repository."},502);}
}
