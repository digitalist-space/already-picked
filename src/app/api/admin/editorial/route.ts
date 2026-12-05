import {authorizedAdmin} from "@/lib/adminAccess";
import {getPublicCuratedCatalog} from "@/lib/curatedCatalog";
import {EDITORIAL_GUIDES} from "@/lib/guideEditorial";
import {GUIDE_INTENT,primaryPicks} from "@/lib/giftDiscovery";
import {RESEARCH} from "@/lib/researchArticles";
import {verifiedForIds,parseVerifiedProducts} from "@/lib/verifiedProductFacts";
import {activeAssociateTag} from "@/lib/affiliate";
import {validateOverride,validateNewGuide,newGuideArtwork,type EditorialOverride} from "@/lib/editorialDraft";
import {randomUUID} from "node:crypto";
const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
function response(data:unknown,status=200){return Response.json(data,{status,headers});}
export async function POST(req:Request){
 const origin=req.headers.get("origin");if(origin&&origin!==new URL(req.url).origin)return response({error:"Cross-origin request denied"},403);
 if(!authorizedAdmin(req.headers.get("x-admin-key")))return response({error:"Invalid admin credentials or admin key is not configured"},401);
 const body=await req.json().catch(()=>null);if(!body||typeof body!=="object")return response({error:"Invalid request"},400);
 if(body.action==="read"){
 const {guides,allPicks,reports}=await getPublicCuratedCatalog();const verified=verifiedForIds(allPicks.map(p=>p.id));
 return response({listings:allPicks.map(p=>({id:p.id,name:p.name,criteria:[...new Set(p.guides.flatMap(g=>GUIDE_INTENT[g.slug]?.criteria||[]))]})),guides:guides.map(g=>({slug:g.page.themeSlug,title:g.page.pageTitle,count:g.productCount,curation:reports[g.page.themeSlug]||null,featured:primaryPicks(g.page.themeSlug,g.picks).length,editorial:EDITORIAL_GUIDES[g.page.themeSlug],intent:GUIDE_INTENT[g.page.themeSlug],missingImages:g.picks.filter(p=>!verified[p.id]?.image).length,missingFacts:g.picks.filter(p=>!Object.keys(verified[p.id]?.facts||{}).length).length})),articles:Object.keys(RESEARCH).length,products:allPicks.length,verified:Object.values(verified).filter(x=>Object.keys(x.facts).length>0).length,images:Object.values(verified).filter(x=>x.image).length,affiliate:!!activeAssociateTag(process.env.AMAZON_ASSOCIATE_TAG),canPublish:!!process.env.ALREADYPICKED_EDITORIAL_GITHUB_TOKEN});
 }

 const token=process.env.ALREADYPICKED_EDITORIAL_GITHUB_TOKEN;if(!token)return response({error:"GitHub publication token not configured. Export your draft for review instead."},503);
 let draft:EditorialOverride|undefined;let newDraft:ReturnType<typeof validateNewGuide>|undefined;let factDraft:{id:string;key:string;record:{value:string;source:string;verifiedOn:string}}|undefined;
 try{
 if(body.action==="publish"&&typeof body.slug==="string"&&Object.hasOwn(EDITORIAL_GUIDES,body.slug)){draft=validateOverride(body.draft);if(draft.budget!==undefined&&draft.budget!==GUIDE_INTENT[body.slug].budget)throw Error("Budget must agree with the existing guide title and catalog cap.");}
 else if(body.action==="publish-new"){newDraft=validateNewGuide(body.draft);if(Object.hasOwn(EDITORIAL_GUIDES,newDraft.slug))throw Error("Guide already exists.");newDraft.publishedOn=new Date().toISOString().slice(0,10);}
 else if(body.action==="publish-fact"){if(body.confirmed!==true||typeof body.id!=="string"||typeof body.key!=="string")throw Error("Confirm the independent source and exact listing identity.");const {allPicks}=await getPublicCuratedCatalog();const pick=allPicks.find(p=>p.id===body.id);if(!pick||!pick.guides.some(g=>GUIDE_INTENT[g.slug]?.criteria.includes(body.key)))throw Error("Choose a listed product and category comparison criterion.");const parsed=parseVerifiedProducts(JSON.stringify({[body.id]:{facts:{[body.key]:body.record}}}));const record=parsed[body.id]?.facts[body.key];if(!record)throw Error("A bounded value, HTTPS source and valid verification date are required.");factDraft={id:body.id,key:body.key,record};}
 else throw Error("Unknown action or guide.");
 }catch(e){return response({error:e instanceof Error?e.message:"Invalid draft"},400);}
 const api="https://api.github.com/repos/digitalist-space/already-picked";
 async function call(path:string,method="GET",payload?:unknown){const r=await fetch(api+path,{method,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},body:payload===undefined?undefined:JSON.stringify(payload),cache:"no-store"});if(!r.ok)throw Error("GitHub operation failed ("+r.status+")");return r.json();}
 try{const main=await call("/git/ref/heads/main");const path=newDraft?"data/editorial-new-guides.json":factDraft?"data/verified-editorial-facts.json":"data/editorial-overrides.json";const file=await call("/contents/"+path+"?ref="+encodeURIComponent(main.object.sha));const current=JSON.parse(Buffer.from(file.content,"base64").toString("utf8"));let title:string;
 if(newDraft){if(Object.hasOwn(current,newDraft.slug))return response({error:"Guide already exists in the latest branch."},409);current[newDraft.slug]=newDraft;title="New editorial guide: "+newDraft.slug;}
 else if(factDraft){current[factDraft.id]={facts:{...current[factDraft.id]?.facts,[factDraft.key]:factDraft.record}};title="Review product evidence: "+factDraft.id;}
 else{current[body.slug]={...current[body.slug],...draft};title="Editorial update: "+body.slug;}
 const branch="editorial/admin-"+randomUUID();await call("/git/refs","POST",{ref:"refs/heads/"+branch,sha:main.object.sha});
 await call("/contents/"+path,"PUT",{message:title,content:Buffer.from(JSON.stringify(current,null,2)+"\n").toString("base64"),sha:file.sha,branch});
 if(newDraft)await call("/contents/public/guide-art/"+newDraft.slug+".svg","PUT",{message:"Add original conceptual guide artwork",content:Buffer.from(newGuideArtwork(newDraft)).toString("base64"),branch});
 const pr=await call("/pulls","POST",{title,head:branch,base:"main",body:"Draft submitted from the authenticated editorial dashboard. Verify evidence, product mapping, suitability and CI before merging. No Google Sheets writes were performed."});return response({url:pr.html_url});}catch{return response({error:"GitHub draft publication failed; check token permissions and repository."},502);}
}
