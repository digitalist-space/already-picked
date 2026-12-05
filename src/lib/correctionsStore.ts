import {createHmac,randomUUID} from "node:crypto";
import {CORRECTION_STATUSES,CORRECTIONS_PAGE_SIZE,EMPTY_COUNTS,type CorrectionInput,type CorrectionRecord,type CorrectionStatus,type CorrectionCounts} from "./corrections.ts";
const prefix="alreadypicked:corrections:v1:";
const hashKey=prefix+"records";
const statusKeys=CORRECTION_STATUSES.map(s=>prefix+"status:"+s);
const countScript=`return {redis.call('ZCARD',KEYS[1]),redis.call('ZCARD',KEYS[2]),redis.call('ZCARD',KEYS[3]),redis.call('ZCARD',KEYS[4])}`;
const createScript=`
local n=redis.call('INCR',KEYS[4])
if n==1 then redis.call('EXPIRE',KEYS[4],3600) end
if n>10 then return {'limited',''} end
local global=redis.call('INCR',KEYS[5])
if global==1 then redis.call('EXPIRE',KEYS[5],3600) end
if global>200 then return {'limited',''} end
local previous=redis.call('GET',KEYS[3])
if previous and redis.call('HEXISTS',KEYS[1],previous)==1 then return {'duplicate',previous} end
if redis.call('HLEN',KEYS[1])>=5000 then return {'full',''} end
redis.call('HSET',KEYS[1],ARGV[1],ARGV[2])
redis.call('ZADD',KEYS[2],ARGV[3],ARGV[1])
redis.call('SET',KEYS[3],ARGV[1],'EX',86400)
return {'created',ARGV[1]}`;
const listScript=`
local ids=redis.call('ZREVRANGE',KEYS[2],ARGV[1],ARGV[2])
local rows={}
for _,id in ipairs(ids) do
 local value=redis.call('HGET',KEYS[1],id)
 if value then table.insert(rows,value) end
end
return {redis.call('ZCARD',KEYS[2]),rows}`;
const updateScript=`
local value=redis.call('HGET',KEYS[1],ARGV[1])
if not value then return 0 end
local record=cjson.decode(value)
if record.status~=ARGV[4] then return -1 end
record.status=ARGV[2]
record.updatedAt=ARGV[3]
for i=2,5 do redis.call('ZREM',KEYS[i],ARGV[1]) end
redis.call('ZADD',KEYS[tonumber(ARGV[5])+2],ARGV[6],ARGV[1])
redis.call('HSET',KEYS[1],ARGV[1],cjson.encode(record))
return 1`;
const deleteScript=`
local value=redis.call('HGET',KEYS[1],ARGV[1])
if not value then return 0 end
local record=cjson.decode(value)
if record.status~='Resolved' and record.status~='Dismissed' then return -1 end
for i=2,5 do redis.call('ZREM',KEYS[i],ARGV[1]) end
redis.call('HDEL',KEYS[1],ARGV[1])
return 1`;
export class CorrectionsUnavailable extends Error{}
type RedisCall=(command:(string|number)[])=>Promise<unknown>;
export function redisCorrectionCall(url:string|undefined,token:string|undefined,fetcher:typeof fetch=fetch):RedisCall{
 let endpoint:URL;try{endpoint=new URL(url||"");if(endpoint.protocol!=="https:"||endpoint.username||endpoint.password||endpoint.search||endpoint.hash||endpoint.pathname!=="/")throw Error();}catch{throw new CorrectionsUnavailable("Correction storage is not configured.");}
 if(!token)throw new CorrectionsUnavailable("Correction storage is not configured.");
 return async command=>{try{
 const r=await fetcher(endpoint.href,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(command),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
 const j=await r.json();if(!r.ok||!j||typeof j!=="object"||"error" in j||!("result" in j))throw Error();
 return j.result;
 }catch{throw new CorrectionsUnavailable("Correction storage is temporarily unavailable.");}};
}
export type CreateResult={outcome:"created"|"duplicate"|"limited"|"full";id:string};
export function createCorrectionsStore(call:RedisCall,secret:string){
 const evalScript=(script:string,keys:string[],args:(string|number)[]=[])=>call(["EVAL",script,keys.length,...keys,...args]);
 const digest=(v:string)=>createHmac("sha256",secret).update(v).digest("hex");
 return {
 async submit(input:CorrectionInput,guideTitle:string,productName:string|null,network:string):Promise<CreateResult>{
  const now=new Date();const id=randomUUID();
  const record:CorrectionRecord={...input,id,guideTitle,productName,createdAt:now.toISOString(),updatedAt:now.toISOString(),status:"New"};
  const dedup=digest(JSON.stringify([input.slug,input.productId,input.reason,input.comment.toLowerCase().replace(/\s+/g," ")]));
  const result=await evalScript(createScript,[hashKey,statusKeys[0],prefix+"dedup:"+dedup,prefix+"rate:"+digest(network),prefix+"global-rate"],[id,JSON.stringify(record),now.getTime()]);
  if(!Array.isArray(result)||!["created","duplicate","limited","full"].includes(String(result[0]))||typeof result[1]!=="string")throw new CorrectionsUnavailable("Unexpected storage response.");
  return {outcome:result[0],id:result[1]} as CreateResult;
 },
 async counts():Promise<CorrectionCounts>{
  const result=await evalScript(countScript,statusKeys);if(!Array.isArray(result)||result.length!==4||result.some(n=>!Number.isInteger(n)||n<0))throw new CorrectionsUnavailable("Unexpected storage response.");
  return Object.fromEntries(CORRECTION_STATUSES.map((s,i)=>[s,result[i]])) as CorrectionCounts;
 },
 async list(status:CorrectionStatus,page:number):Promise<{total:number;records:CorrectionRecord[]}>{
  const offset=page*CORRECTIONS_PAGE_SIZE;const result=await evalScript(listScript,[hashKey,statusKeys[CORRECTION_STATUSES.indexOf(status)]],[offset,offset+CORRECTIONS_PAGE_SIZE-1]);
  if(!Array.isArray(result)||!Number.isInteger(result[0])||!Array.isArray(result[1]))throw new CorrectionsUnavailable("Unexpected storage response.");
  const records=result[1].map((r:unknown)=>typeof r==="string"?JSON.parse(r):r) as CorrectionRecord[];
  return {total:result[0],records};
 },
 async update(id:string,status:CorrectionStatus,previous:CorrectionStatus){const now=new Date();return Number(await evalScript(updateScript,[hashKey,...statusKeys],[id,status,now.toISOString(),previous,CORRECTION_STATUSES.indexOf(status),now.getTime()]));},
 async remove(id:string){return Number(await evalScript(deleteScript,[hashKey,...statusKeys],[id]));}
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
 const token=process.env.ALREADYPICKED_CORRECTIONS_REDIS_TOKEN;
 return createCorrectionsStore(redisCorrectionCall(process.env.ALREADYPICKED_CORRECTIONS_REDIS_URL,token),token!);
}
