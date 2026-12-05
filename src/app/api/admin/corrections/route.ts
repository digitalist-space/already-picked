import {authorizedAdmin} from "@/lib/adminAccess";
import {validStatus,validReportId,parsePage} from "@/lib/corrections";
import {correctionsStore} from "@/lib/correctionsStore";
import {boundedJson,sameOrigin,correctionResponse as response} from "@/lib/correctionHttp";
export const runtime="nodejs";
export async function POST(req:Request){
 if(!sameOrigin(req))return response({error:"Cross-origin request denied."},403);
 // Fixture key is usable only in CI's explicitly enabled non-Vercel fixture environment.
 const expected=process.env.ALREADYPICKED_QA_FIXTURE==="1"&&!process.env.VERCEL&&process.env.CI==="true"?"qa-corrections-key":process.env.THEMECART_ADMIN_KEY;
 if(!authorizedAdmin(req.headers.get("x-admin-key"),expected))return response({error:"Unauthorized."},401);
 let body;try{body=await boundedJson(req);if(!body||typeof body!=="object")throw Error();}catch{return response({error:"Invalid request."},400);}
 try{
 const store=correctionsStore();
 if(body.action==="list"&&validStatus(body.status)){const page=parsePage(body.page);const [counts,list]=await Promise.all([store.counts(),store.list(body.status,page)]);return response({counts,...list,page});}
 if(body.action==="update"&&validReportId(body.id)&&validStatus(body.status)&&validStatus(body.previous)){const result=await store.update(body.id,body.status,body.previous);return result===1?response({ok:true}):response({error:result===0?"Report not found.":"Report changed; refresh the inbox."},result===0?404:409);}
 if(body.action==="delete"&&validReportId(body.id)&&body.confirmed===true){const result=await store.remove(body.id);return result===1?response({ok:true}):response({error:result===0?"Report not found.":"Resolve or dismiss the report before deleting it."},result===0?404:409);}
 return response({error:"Invalid action."},400);
 }catch{return response({error:"Corrections storage is not configured or temporarily unavailable."},503);}
}
