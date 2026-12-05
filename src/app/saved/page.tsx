import type {Metadata} from "next";import SavedGifts from "@/components/SavedGifts";import {getPublicCuratedCatalog} from "@/lib/curatedCatalog";
export const metadata:Metadata={title:"My gift list",robots:{index:false,follow:false},alternates:{canonical:"/saved"}};
export default async function Page(){const {allPicks}=await getPublicCuratedCatalog();return <div className="catalog-page"><div className="catalog-heading"><p className="eyebrow">Your shortlist</p><h1>My gift list</h1><p>Keep potential gifts together and organize them by recipient.</p></div><SavedGifts picks={allPicks}/></div>;}
