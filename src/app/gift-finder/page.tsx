import type {Metadata} from "next";import GiftFinder from "@/components/GiftFinder";
export const metadata:Metadata={title:"Gift Finder",description:"Find thoughtful gifts by recipient, interests, occasion and budget.",alternates:{canonical:"/gift-finder"}};
import {getPublicCuratedCatalog} from "@/lib/curatedCatalog";
export default async function Page(){const {allPicks}=await getPublicCuratedCatalog();return <div className="guide-page"><div className="catalog-heading"><p className="eyebrow">Find something worth giving</p><h1>Gift Finder</h1><p>Start with the person, not the product. Match our buying guides to the recipient and your budget.</p></div><GiftFinder picks={allPicks}/></div>;}
