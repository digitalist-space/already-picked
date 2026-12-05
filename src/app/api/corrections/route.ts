import {parseCorrection} from "@/lib/corrections";
import {correctionsStore} from "@/lib/correctionsStore";
import {boundedJson,sameOrigin,correctionResponse as response} from "@/lib/correctionHttp";
import {getGuideEditorial} from "@/lib/guideEditorial";
import {getPublicCuratedCatalog} from "@/lib/curatedCatalog";
export const runtime="nodejs";
export async function POST(req:Request){
 if(!sameOrigin(req))return response({error:"Cross-origin request denied."},403);
 let input:ReturnType<typeof parseCorrection>;
 try{input=parseCorrection(await boundedJson(req));}catch(e){return response({error:e instanceof Error?e.message:"Invalid report."},400);}
 const guide=getGuideEditorial(input.slug);if(!guide)return response({error:"Guide not found."},404);
 try{
 const store=correctionsStore();
 let productName:string|null=null;
 if(input.productId){const {guides}=await getPublicCuratedCatalog();const product=guides.find(g=>g.page.themeSlug===input.slug)?.picks.find(p=>p.id===input.productId);if(!product)return response({error:"This product is no longer in the guide. Submit a guide-level report instead."},400);productName=product.name;}
 // Use Vercel's overwritten header, not an arbitrary client-supplied X-Forwarded-For.
 // Only a short-lived keyed hash is used for throttling; no IP is saved in the report.
 const network=process.env.VERCEL?req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim().slice(0,100)||"unknown":"local";
 const result=await store.submit(input,guide.title,productName,network);
 if(result.outcome==="limited")return response({error:"Too many reports. Please try again later."},429);
 if(result.outcome==="full")return response({error:"The corrections inbox is temporarily unavailable."},503);
 return response({ok:true,duplicate:result.outcome==="duplicate"},result.outcome==="created"?201:200);
 }catch{return response({error:"Reporting is temporarily unavailable. Your report was not confirmed as saved."},503);}
}
