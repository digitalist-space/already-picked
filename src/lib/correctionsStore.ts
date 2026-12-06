import {createHmac,randomUUID} from "node:crypto";
import {CORRECTION_STATUSES,CORRECTIONS_PAGE_SIZE,EMPTY_COUNTS,validReportId,type CorrectionInput,type CorrectionRecord,type CorrectionStatus,type CorrectionCounts} from "./corrections.ts";
export class CorrectionsUnavailable extends Error{}
function rpcError(status:number,code:unknown){
 if(status===401)return "Supabase rejected the server API key (HTTP 401). Verify the key belongs to the AlreadyPicked project.";
 if(code==="42501"||status===403)return "Supabase denied the database operation (permission error). Check the service_role grants and server key.";
 if(code==="PGRST202"||code==="PGRST106"||status===404)return "Supabase could not locate the corrections RPC. Verify the migration, exposed public schema and Data API settings.";
 if(status===429)return "Supabase rate limit reached.";
 return "Supabase returned an unsuccessful database response (HTTP "+status+").";
}
type RpcCall=(name:string,args:Record<string,unknown>)=>Promise<unknown>;
const allowedRpc=new Set(["ap_corrections_submit","ap_corrections_counts","ap_corrections_list","ap_corrections_update","ap_corrections_remove"]);
export function supabaseCorrectionCall(url:string|undefined,key:string|undefined,fetcher:typeof fetch=fetch):RpcCall{
 let endpoint:URL;
 try{endpoint=new URL(url?.trim()||"");if(endpoint.protocol!=="https:"||! /^[a-z0-9]+\.supabase\.co$/.test(endpoint.hostname)||endpoint.port||endpoint.username||endpoint.password||endpoint.search||endpoint.hash||!["/","/rest/v1","/rest/v1/"].includes(endpoint.pathname))throw Error();}catch{throw new CorrectionsUnavailable("ALREADYPICKED_SUPABASE_URL is missing or invalid. Use the project HTTPS URL.");}
 key=key?.trim();
 if(!key||(!key.startsWith("sb_secret_")&&!/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(key)))throw new CorrectionsUnavailable("ALREADYPICKED_SUPABASE_SECRET_KEY is missing or invalid. Use a server secret or legacy service_role key.");
 const headers:Record<string,string>={apikey:key,"Content-Type":"application/json"};
 if(key.startsWith("eyJ"))headers.Authorization="Bearer "+key;
 return async(name,args)=>{if(!allowedRpc.has(name))throw new CorrectionsUnavailable("Unexpected database operation.");try{
 const r=await fetcher(new URL("/rest/v1/rpc/"+name,endpoint),{method:"POST",headers,body:JSON.stringify(args),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
 if(!r.ok){const body:unknown=await r.json().catch(()=>null);const code=body&&typeof body==="object"&&"code" in body?body.code:null;throw new CorrectionsUnavailable(rpcError(r.status,code));}return await r.json();
 }catch(e){if(e instanceof CorrectionsUnavailable)throw e;throw new CorrectionsUnavailable("Could not reach Supabase or decode its response. Check the project URL, project availability and Data API.");}};
}
export type CreateResult={outcome:"created"|"duplicate"|"limited"|"full";id:string};
export function createCorrectionsStore(call:RpcCall,secret:string){
 const digest=(v:string)=>createHmac("sha256",secret).update(v).digest("hex");
 return {
 async submit(input:CorrectionInput,guideTitle:string,productName:string|null,network:string):Promise<CreateResult>{
 const id=randomUUID();
 const result=await call("ap_corrections_submit",{p_id:id,p_slug:input.slug,p_guide_title:guideTitle,p_product_id:input.productId,p_product_name:productName,p_reason:input.reason,p_comment:input.comment,p_fingerprint:digest(JSON.stringify([input.slug,input.productId,input.reason,input.comment.toLowerCase().replace(/\s+/g," ")])),p_network:digest(network)}) as CreateResult|null;
 if(!result||!["created","duplicate","limited","full"].includes(result.outcome)||typeof result.id!=="string"||(["created","duplicate"].includes(result.outcome)&&!validReportId(result.id)))throw new CorrectionsUnavailable("Unexpected storage response.");
 return result;
 },
 async counts():Promise<CorrectionCounts>{const result=await call("ap_corrections_counts",{}) as CorrectionCounts|null;if(!result||CORRECTION_STATUSES.some(s=>!Number.isInteger(result[s])||result[s]<0))throw new CorrectionsUnavailable("Unexpected storage response.");return result;},
 async list(status:CorrectionStatus,page:number):Promise<{total:number;records:CorrectionRecord[]}>{const result=await call("ap_corrections_list",{p_status:status,p_offset:page*CORRECTIONS_PAGE_SIZE}) as {total:number;records:CorrectionRecord[]}|null;if(!result||!Number.isInteger(result.total)||!Array.isArray(result.records))throw new CorrectionsUnavailable("Unexpected storage response.");return result;},
 async update(id:string,status:CorrectionStatus,previous:CorrectionStatus){return Number(await call("ap_corrections_update",{p_id:id,p_status:status,p_previous:previous}));},
 async remove(id:string){return Number(await call("ap_corrections_remove",{p_id:id}));}
 };
}
// Test-only local store. Never enabled in Vercel or ordinary production deployments.
const fixtureGlobal=globalThis as typeof globalThis&{__alreadypickedQaCorrections?:{records:Map<string,CorrectionRecord>;fingerprints:Map<string,string>}};
const {records:fixtureRecords,fingerprints:fixtureFingerprints}=fixtureGlobal.__alreadypickedQaCorrections??={records:new Map<string,CorrectionRecord>(),fingerprints:new Map<string,string>()};
function fixtureStore():ReturnType<typeof createCorrectionsStore>{
 return {
 async submit(input:CorrectionInput,guideTitle:string,productName:string|null):Promise<CreateResult>{const fingerprint=JSON.stringify(input);const prior=fixtureFingerprints.get(fingerprint);if(prior)return {outcome:"duplicate",id:prior};const id=randomUUID(),now=new Date().toISOString();fixtureRecords.set(id,{...input,id,guideTitle,productName,createdAt:now,updatedAt:now,status:"New"});fixtureFingerprints.set(fingerprint,id);return {outcome:"created",id};},
 async counts(){const result={...EMPTY_COUNTS};for(const r of fixtureRecords.values())result[r.status]++;return result;},
 async list(status:CorrectionStatus,page:number){const rows=[...fixtureRecords.values()].filter(r=>r.status===status).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));return {total:rows.length,records:rows.slice(page*CORRECTIONS_PAGE_SIZE,(page+1)*CORRECTIONS_PAGE_SIZE)};},
 async update(id:string,status:CorrectionStatus,previous:CorrectionStatus){const r=fixtureRecords.get(id);if(!r)return 0;if(r.status!==previous)return -1;fixtureRecords.set(id,{...r,status,updatedAt:new Date().toISOString()});return 1;},
 async remove(id:string){const r=fixtureRecords.get(id);if(!r)return 0;if(r.status!=="Resolved"&&r.status!=="Dismissed")return -1;fixtureRecords.delete(id);for(const [k,v] of fixtureFingerprints)if(v===id)fixtureFingerprints.delete(k);return 1;}
 };
}
export function correctionsStore(){
 if(process.env.ALREADYPICKED_QA_FIXTURE==="1"&&!process.env.VERCEL&&process.env.CI==="true")return fixtureStore();
 const key=process.env.ALREADYPICKED_SUPABASE_SECRET_KEY;
 const secret=process.env.ALREADYPICKED_CORRECTIONS_HASH_SECRET;
 if(!secret||secret.trim().length<32)throw new CorrectionsUnavailable("ALREADYPICKED_CORRECTIONS_HASH_SECRET is missing or shorter than 32 characters.");
 return createCorrectionsStore(supabaseCorrectionCall(process.env.ALREADYPICKED_SUPABASE_URL,key),secret);
}
