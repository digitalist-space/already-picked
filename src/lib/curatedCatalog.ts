import { getPublishedGuideSelections } from "./products";
import { editorialDirectory } from "./editorialDirectory";
import { mergeCuratedPicks, publicCuratedPick, type CuratedPick } from "./curatedPublic";

export async function getPublicCuratedCatalog() {
  const editorial = editorialDirectory();
  // Missing or temporarily unavailable Sheets should not make the editorial
  // site fail to build or publish a raw fallback catalog.
  const selections = await getPublishedGuideSelections().catch((error: unknown) => {
    console.error("Curated catalog unavailable", error);
    return [];
  });
  const bySlug = new Map(selections.map((entry) => [entry.page.themeSlug, entry.products]));
  const guides = editorial.map(({page}) => {
    const guide = {slug:page.themeSlug, title:page.pageTitle};
    const picks = (bySlug.get(page.themeSlug) || []).flatMap((product) => {
      const pick = publicCuratedPick(product, guide, process.env.AMAZON_ASSOCIATE_TAG);
      return pick ? [pick] : [];
    });
    return {page, productCount:picks.length, picks};
  });
  const allPicks: CuratedPick[] = mergeCuratedPicks(guides.flatMap((g) => g.picks));
  return {guides, allPicks};
}
