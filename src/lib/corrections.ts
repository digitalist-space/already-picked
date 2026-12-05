export const CORRECTION_REASONS=["Incorrect product information","Outdated or unavailable product","Incorrect buying advice","Other issue"] as const;
export const CORRECTION_STATUSES=["New","In Review","Resolved","Dismissed"] as const;
export type CorrectionReason=typeof CORRECTION_REASONS[number];
export type CorrectionStatus=typeof CORRECTION_STATUSES[number];
export type CorrectionInput={slug:string;productId:string|null;reason:CorrectionReason;comment:string};
export type CorrectionRecord=CorrectionInput&{id:string;guideTitle:string;productName:string|null;createdAt:string;updatedAt:string;status:CorrectionStatus};
export type CorrectionCounts=Record<CorrectionStatus,number>;
export const EMPTY_COUNTS:CorrectionCounts={"New":0,"In Review":0,"Resolved":0,"Dismissed":0};
export function validStatus(v:unknown):v is CorrectionStatus{return typeof v==="string"&&(CORRECTION_STATUSES as readonly string[]).includes(v);}
export function validReportId(v:unknown):v is string{return typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);}
export function parseCorrection(raw:unknown):CorrectionInput{
 if(!raw||typeof raw!=="object"||Array.isArray(raw))throw Error("Invalid report.");
 const x=raw as Record<string,unknown>;
 if(typeof x.slug!=="string"||! /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.slug)||x.slug.length>100)throw Error("Invalid guide.");
 if(typeof x.reason!=="string"||!(CORRECTION_REASONS as readonly string[]).includes(x.reason))throw Error("Choose a reason.");
 if(x.productId!==null&&x.productId!==undefined&&(typeof x.productId!=="string"||! /^[A-Z0-9]{10}$/.test(x.productId)))throw Error("Invalid product.");
 if(x.comment!==undefined&&typeof x.comment!=="string")throw Error("Invalid comment.");
 const comment=(typeof x.comment==="string"?x.comment:"").trim();
 if(comment.length>600)throw Error("Comments must be 600 characters or fewer.");
 if(x.website)throw Error("Invalid report.");
 return {slug:x.slug,productId:typeof x.productId==="string"?x.productId:null,reason:x.reason as CorrectionReason,comment};
}
export function parsePage(v:unknown){return typeof v==="number"&&Number.isInteger(v)&&v>=0&&v<=199?v:0;}
export const CORRECTIONS_PAGE_SIZE=25;
