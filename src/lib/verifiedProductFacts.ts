import editorialFacts from "../../data/verified-editorial-facts.json" with {type:"json"};
// Source-backed facts are optional. No historical retailer fields are used.
// Owner supplies independently checked facts and explicitly licensed local images.
export type VerifiedFact={value:string;source:string;verifiedOn:string};
export type VerifiedProduct={facts:Record<string,VerifiedFact>;image?:{path:string;source:string;credit:string;verifiedOn:string}};
export type VerifiedProducts=Record<string,VerifiedProduct>;
function validDate(value:unknown):value is string {return typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value&&value<=new Date().toISOString().slice(0,10);}
function validSource(value:unknown):value is string{if(typeof value!=="string")return false;try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password;}catch{return false;}}
export function parseVerifiedProducts(raw:string|undefined):VerifiedProducts{
 const result:VerifiedProducts=Object.create(null);
 if(!raw)return result;
 try{const data:unknown=JSON.parse(raw);if(!data||typeof data!=="object"||Array.isArray(data))return result;
 for(const [id,entry] of Object.entries(data)){if(!/^[A-Z0-9]{10}$/.test(id)||!entry||typeof entry!=="object")continue;
 const facts:Record<string,VerifiedFact>=Object.create(null);
 if(entry.facts&&typeof entry.facts==="object"&&!Array.isArray(entry.facts))for(const [key,record] of Object.entries(entry.facts)){
 if(!record||typeof record!=="object"||key.length>60)continue;const r=record as Record<string,unknown>;
 if(typeof r.value==="string"&&r.value.trim()&&r.value.length<=240&&validSource(r.source)&&validDate(r.verifiedOn))facts[key]={value:r.value.trim(),source:r.source,verifiedOn:r.verifiedOn};
 }
 const image=entry.image;
 const approved=image&&typeof image==="object"&&image.rightsConfirmed===true&&typeof image.path==="string"&&/^\/licensed-products\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|avif)$/.test(image.path)&&validSource(image.source)&&typeof image.credit==="string"&&image.credit.trim()&&validDate(image.verifiedOn);
 result[id]={facts,...(approved?{image:{path:image.path,source:image.source,credit:image.credit,verifiedOn:image.verifiedOn}}:{})};
 }}catch{/* fail closed */}
 return result;
}
// Exact named editions cross-checked against the existing curated listing references.
export const PUBLISHER_FACTS:VerifiedProducts={
  "B09JT3NJFF": {
    "facts": {
      "Player count": {
        "value": "2–4 players",
        "source": "https://25thcenturygames.com/products/sunny-day-sardines",
        "verifiedOn": "2026-12-05"
      },
      "Recommended age": {
        "value": "8+",
        "source": "https://25thcenturygames.com/products/sunny-day-sardines",
        "verifiedOn": "2026-12-05"
      },
      "Playing time": {
        "value": "15 minutes (publisher estimate)",
        "source": "https://25thcenturygames.com/products/sunny-day-sardines",
        "verifiedOn": "2026-12-05"
      }
    }
  },
  "B0F8526G11": {
    "facts": {
      "Player count": {
        "value": "2–5 players",
        "source": "https://instructions.hasbro.com/en-us/instruction/monopoly-deal-disney-stitch-edition-card-game",
        "verifiedOn": "2026-12-05"
      },
      "Recommended age": {
        "value": "8+",
        "source": "https://instructions.hasbro.com/en-us/instruction/monopoly-deal-disney-stitch-edition-card-game",
        "verifiedOn": "2026-12-05"
      },
      "Playing time": {
        "value": "About 15 minutes (publisher estimate)",
        "source": "https://instructions.hasbro.com/en-us/instruction/monopoly-deal-disney-stitch-edition-card-game",
        "verifiedOn": "2026-12-05"
      }
    }
  }
};
export function verifiedForIds(ids:string[]):VerifiedProducts{
 const reviewed=parseVerifiedProducts(JSON.stringify(editorialFacts));
 const external=parseVerifiedProducts(process.env.ALREADYPICKED_VERIFIED_PRODUCTS_JSON);
 const all=Object.fromEntries([...new Set([...Object.keys(reviewed),...Object.keys(external)])].map(id=>[id,{...reviewed[id],...external[id],facts:{...reviewed[id]?.facts,...external[id]?.facts}}]));
 return Object.fromEntries(ids.filter(id=>Object.hasOwn(PUBLISHER_FACTS,id)||all[id]).map(id=>[id,{...PUBLISHER_FACTS[id],...all[id],facts:{...PUBLISHER_FACTS[id]?.facts,...all[id]?.facts}}]));
}
