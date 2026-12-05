import { getPublishedGuideSelections } from "./products";
import { editorialDirectory } from "./editorialDirectory";
import { mergeCuratedPicks, publicCuratedPick, type CuratedPick } from "./curatedPublic";

export async function getPublicCuratedCatalog() {
  const editorial = editorialDirectory();
  if(process.env.ALREADYPICKED_QA_FIXTURE==="1"&&!process.env.VERCEL){const slug="book-lover-gifts-and-reading-accessories-under-15";const page=editorial.find(g=>g.page.themeSlug===slug)!.page;const picks:CuratedPick[]=["Clip-on book light","Magnetic bookmark"].map((name,i)=>({id:i?"B000000002":"B000000001",name,type:i?"Bookmark":"Book light",category:"Reading",useCase:name,href:"https://www.amazon.com/dp/"+(i?"B000000002":"B000000001"),paid:false,guides:[{slug,title:page.pageTitle}]}));return {guides:editorial.map(g=>({...g,productCount:g.page.themeSlug===slug?picks.length:0,picks:g.page.themeSlug===slug?picks:[]})),allPicks:picks,reports:{} as Record<string,{input:number;eligible:number;removed:{id:string;winner?:string;reason:string;cluster:string}[]}>};}
  // Missing or temporarily unavailable Sheets should not make the editorial
  // site fail to build or publish a raw fallback catalog.
  const selections = await getPublishedGuideSelections().catch((error: unknown) => {
    console.error("Curated catalog unavailable", error);
    return [];
  });
  const bySlug = new Map(selections.map((entry) => [entry.page.themeSlug, entry.products]));
  const reports=Object.fromEntries(selections.map(entry=>[entry.page.themeSlug,entry.report]));
  const guides = editorial.map(({page}) => {
    const guide = {slug:page.themeSlug, title:page.pageTitle};
    const picks = (bySlug.get(page.themeSlug) || []).flatMap((product) => {
      const pick = publicCuratedPick(product, guide, process.env.AMAZON_ASSOCIATE_TAG);
      return pick ? [pick] : [];
    });
    return {page, productCount:picks.length, picks};
  });
  const allPicks: CuratedPick[] = mergeCuratedPicks(guides.flatMap((g) => g.picks));
  return {guides, allPicks, reports};
}
