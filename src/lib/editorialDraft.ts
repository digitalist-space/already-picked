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

export type NewGuideDraft={slug:string;title:string;category:string;publishedOn:string;intro:string;magazine:{headline:string;paragraphs:string[]};options:{name:string;choose:string;tradeoff:string}[];checks:string[];faq:{question:string;answer:string}[];intent:{budget:number|null;recipients:string[];interests:string[];occasions:string[];criteria:string[];angles:[string,string,string][]}};
const reserved=new Set(["admin","api","about","bundles","compare","editorial-methodology","gift-finder","newsletter","pin","privacy","products","research","saved","shared","themes","guide-art","licensed-products","feed","robots","sitemap"]);
export function validateNewGuide(raw:unknown):NewGuideDraft{
 if(!raw||typeof raw!=="object"||Array.isArray(raw))throw Error("Expected a new guide object.");
 const d=raw as Record<string,unknown>;const text=(v:unknown,min:number,max:number)=>{if(typeof v!=="string"||v.trim().length<min||v.trim().length>max)throw Error("Invalid new guide text length.");return v.trim();};
 const slug=text(d.slug,3,100);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||reserved.has(slug))throw Error("Invalid or reserved guide slug.");
 const title=text(d.title,8,120),category=text(d.category,3,60);const date=text(d.publishedOn,10,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error("Invalid publication date.");
 const copy=validateOverride({intro:d.intro,checks:d.checks,faq:d.faq});
 const magazineRaw=d.magazine;if(!magazineRaw||typeof magazineRaw!=="object"||Array.isArray(magazineRaw))throw Error("Provide a magazine introduction.");const magazineInput=magazineRaw as Record<string,unknown>;if(!Array.isArray(magazineInput.paragraphs)||magazineInput.paragraphs.length!==3)throw Error("Provide three magazine paragraphs.");const paragraphs=magazineInput.paragraphs.map(p=>text(p,40,900));const words=paragraphs.join(" ").split(/\s+/).length;const magazine={headline:text(magazineInput.headline,12,120),paragraphs};if(words<100||words>180)throw Error("Magazine introduction must contain 100–180 words.");
 if(!Array.isArray(d.options)||d.options.length<3||d.options.length>5)throw Error("Provide 3–5 distinct buying options.");
 const options=d.options.map(x=>{if(!x||typeof x!=="object")throw Error("Invalid option.");return{name:text(x.name,3,80),choose:text(x.choose,30,500),tradeoff:text(x.tradeoff,30,500)};});
 if(new Set(options.map(x=>x.name.toLowerCase())).size!==options.length)throw Error("Duplicate buying options.");
 if(!d.intent||typeof d.intent!=="object")throw Error("Provide intent metadata.");const i=d.intent as Record<string,unknown>;const intent=validateOverride({budget:i.budget,recipients:i.recipients,interests:i.interests,occasions:i.occasions});
 const cap=slug.match(/-under-(\d+)(?:-|$)/)?.[1];if(cap&&Number(cap)!==intent.budget)throw Error("Budget must agree with the slug.");if(intent.budget!==null&&!title.includes("$"+intent.budget))throw Error("Budget must agree with the title.");
 if(!Array.isArray(i.criteria)||i.criteria.length<4||i.criteria.length>8)throw Error("Provide 4–8 comparison criteria.");
 const criteria=i.criteria.map(x=>text(x,3,60));if(new Set(criteria).size!==criteria.length)throw Error("Duplicate comparison criteria.");
 if(!Array.isArray(i.angles)||i.angles.length!==5)throw Error("Provide five selection angles.");
 const angles=i.angles.map(x=>{if(!Array.isArray(x)||x.length!==3)throw Error("Angle must contain label, pipe-separated literal terms, and reason.");const pattern=text(x[1],3,120);if(!/^[a-zA-Z0-9 '\-]+(?:\|[a-zA-Z0-9 '\-]+)*$/.test(pattern))throw Error("Use literal keywords separated by |, not regular-expression syntax.");return [text(x[0],3,60),pattern,text(x[2],30,350)] as [string,string,string];});
 if(new Set(angles.map(x=>x[0].toLowerCase())).size!==5)throw Error("Duplicate angles.");
 return {slug,title,category,publishedOn:date,intro:copy.intro!,magazine,options,checks:copy.checks!,faq:copy.faq!,intent:{budget:intent.budget!,recipients:intent.recipients!,interests:intent.interests!,occasions:intent.occasions!,criteria,angles}};
}
export function newGuideArtwork(guide:NewGuideDraft){const esc=(s:string)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");const words=guide.title.split(" ");const lines:string[]=[];let line="";for(const w of words){if((line+" "+w).trim().length>32&&line){lines.push(line);line=w;}else line=(line+" "+w).trim();}if(line)lines.push(line);return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#d9ece4"/><circle cx="650" cy="112" r="110" fill="#a9c8b6"/><rect x="64" y="65" width="470" height="320" rx="20" fill="#fffefa"/><text x="100" y="122" font-size="24" font-family="sans-serif" fill="#174c3c">AlreadyPicked buying guide</text>'+lines.slice(0,5).map((s,i)=>'<text x="100" y="'+(185+i*42)+'" font-size="32" font-weight="bold" font-family="sans-serif" fill="#18231f">'+esc(s)+'</text>').join("")+'<path d="M620 220h100v100H620z M670 220v100 M620 265h100" stroke="#174c3c" stroke-width="9" fill="none"/></svg>';}
