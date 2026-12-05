import {getMagazineIntro} from "@/lib/guideMagazine";
export default function GuideMagazineIntro({slug}:{slug:string}){
 const article=getMagazineIntro(slug);if(!article)return null;
 return <section className="guide-magazine" id="guide-editorial-introduction" aria-labelledby="guide-magazine-heading"><div className="guide-magazine-label">From the editors</div><div className="guide-magazine-copy"><h2 id="guide-magazine-heading">{article.headline}</h2>{article.paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div></section>;
}
