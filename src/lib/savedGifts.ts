export type SavedGift = {id:string; recipient:string; note:string};
export const SAVED_KEY="alreadypicked.saved.v1";
export const SAVED_EVENT="alreadypicked.saved.change";
export function parseSaved(raw:string|null):SavedGift[]{
 try{const v:unknown=JSON.parse(raw||"[]");if(!Array.isArray(v))return [];const seen=new Set<string>();return v.flatMap(x=>{if(!x||typeof x!=="object"||typeof x.id!=="string"||!/^([A-Z0-9]{10})$/.test(x.id)||seen.has(x.id))return [];seen.add(x.id);return [{id:x.id,recipient:typeof x.recipient==="string"?x.recipient.slice(0,80):"",note:typeof x.note==="string"?x.note.slice(0,200):""}];}).slice(0,100);}catch{return [];}
}
