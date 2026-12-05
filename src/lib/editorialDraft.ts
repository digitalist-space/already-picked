export type EditorialOverride={intro?:string;checks?:string[];faq?:{question:string;answer:string}[];budget?:number|null;recipients?:string[];interests?:string[];occasions?:string[]};
export type EditorialOverrides=Record<string,EditorialOverride>;
const allowed={recipients:["Partner","Friend","Coworker","Parent","Child"],interests:["Reading","Games","Crafts","Home & Decor","Technology","Desk & Work","Accessories"],occasions:["Christmas","Birthday","Secret Santa","Thank you","Housewarming","Just because"]};
export function validateOverride(raw:unknown):EditorialOverride {
 if(!raw||typeof raw!=="object"||Array.isArray(raw))throw Error("Expected a draft object.");
 const input=raw as Record<string,unknown>;const result:EditorialOverride={};
 const keys=["intro","checks","faq","budget","recipients","interests","occasions"];
 if(Object.keys(input).some(k=>!keys.includes(k)))throw Error("Unknown draft field.");
 const text=(v:unknown,min:number,max:number)=>{if(typeof v!=="string"||v.trim().length<min||v.trim().length>max)throw Error("Invalid editorial text length.");return v.trim();};
 if("intro" in input)result.intro=text(input.intro,180,2500);
 if("checks" in input){if(!Array.isArray(input.checks)||input.checks.length<3||input.checks.length>8)throw Error("Provide 3–8 buying checks.");result.checks=input.checks.map(v=>text(v,15,350));}
 if("faq" in input){if(!Array.isArray(input.faq)||input.faq.length<3||input.faq.length>8)throw Error("Provide 3–8 FAQs.");result.faq=input.faq.map(v=>{if(!v||typeof v!=="object"||Object.keys(v).some(k=>k!=="question"&&k!=="answer"))throw Error("Invalid FAQ.");return {question:text(v.question,8,200),answer:text(v.answer,15,700)};});}
 if("budget" in input){if(input.budget!==null&&![5,10,15,20,25].includes(input.budget as number))throw Error("Invalid budget.");result.budget=input.budget as number|null;}
 for(const key of ["recipients","interests","occasions"] as const){if(key in input){const vals=input[key];if(!Array.isArray(vals)||!vals.length||vals.some(v=>typeof v!=="string"||!allowed[key].includes(v)))throw Error("Invalid "+key);result[key]=[...new Set(vals)] as string[];}}
 return result;
}
