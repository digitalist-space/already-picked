import {timingSafeEqual,createHash} from "node:crypto";
export function authorizedAdmin(key:unknown,expected=process.env.THEMECART_ADMIN_KEY){if(typeof key!=="string"||!expected||key.length>4096)return false;const hash=(value:string)=>createHash("sha256").update(value).digest();return timingSafeEqual(hash(key),hash(expected));}
