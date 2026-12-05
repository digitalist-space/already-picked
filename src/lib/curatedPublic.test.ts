import assert from "node:assert/strict";
import test from "node:test";
import type { Product } from "./types.ts";
import { publicCuratedPick, mergeCuratedPicks, selectedCuratedPicks } from "./curatedPublic.ts";
const product: Product = {id:"1",asin:"B012345678",title:"Acme clip-on book light, rechargeable",description:"retailer marketing copy",price:12.99,originalPrice:19.99,rating:4.8,reviewCount:87654,category:"Reading Lights",subcategory:"Book Lights",imageUrl:"https://m.media-amazon.com/images/example.jpg",affiliateUrl:"https://amazon.com/dp/B012345678?tag=digitalist0d-20",tags:["secret"],featured:true,dateAdded:"2026-08-01",specs:{Dimensions:"retailer value"},shortHook:"unverified",status:"active"};
const guide={slug:"book-guide",title:"Book guide"};
test("curated projection sends only explicitly allowed editorial references",()=>{
 const p=publicCuratedPick(product,guide,"digitalist0d-20")!;
 assert.deepEqual(Object.keys(p).sort(),["id","name","kind","description","check","type","category","useCase","href","paid","guides"].sort());
 assert.equal(p.id,"B012345678");
 assert.equal(p.href,"https://www.amazon.com/dp/B012345678");
 assert.equal(p.paid,false);
 const json=JSON.stringify(p);
 for(const forbidden of ["12.99","19.99","87654","m.media-amazon.com","retailer marketing copy","retailer value","digitalist0d-20","unverified"]) assert.ok(!json.includes(forbidden), `Unexpected public value: ${forbidden}`);
 assert.equal(publicCuratedPick({...product,status:"archived"},guide),undefined);
 assert.equal(publicCuratedPick({...product,asin:"bad/id"},guide),undefined);
 assert.equal(publicCuratedPick(product,guide,"newtag-20")?.paid,true);
});
test("duplicates across guides merge and compare only permits four known unique references",()=>{
 const a=publicCuratedPick(product,guide)!;
 const b=publicCuratedPick(product,{slug:"another",title:"Another"})!;
 const merged=mergeCuratedPicks([a,b,a]);
 assert.equal(merged.length,1);
 assert.equal(merged[0].guides.length,2);
 assert.equal(selectedCuratedPicks(merged,"bad,B012345678,b012345678").length,1);
 assert.equal(selectedCuratedPicks(merged,["B012345678"]).length,0);
});
