import articles from "../../data/guide-magazine-intros.json" with {type:"json"};
export type MagazineIntro={headline:string;paragraphs:string[]};
export const MAGAZINE_INTROS:Record<string,MagazineIntro>=articles;
export function getMagazineIntro(slug:string):MagazineIntro|undefined{return Object.hasOwn(MAGAZINE_INTROS,slug)?MAGAZINE_INTROS[slug]:undefined;}
