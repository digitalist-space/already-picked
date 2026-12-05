import Link from "next/link";
import { editorialShopLinks } from "@/lib/affiliate";
import type { GuideEditorial as Editorial } from "@/lib/guideEditorial";

export default function GuideEditorial({ editorial, slug }: { editorial: Editorial; slug: string }) {
  const links = editorialShopLinks(slug);
  const hasLinks = editorial.options.some((option) => Boolean(links[option.name]));
  return (
    <section className="guide-editorial" aria-labelledby="buying-advice-title">
      <div className="guide-editorial-intro">
        <p className="eyebrow">The AlreadyPicked buying approach</p>
        <h2 id="buying-advice-title">Buying advice: start with the right type</h2>
        <p>{editorial.intro}</p>
      </div>
      {hasLinks && <p className="curated-disclosure">Affiliate disclosure: As an Amazon Associate, I earn from qualifying purchases. Links marked as paid may earn us a commission.</p>}
      <div className="guide-option-grid">
        {editorial.options.map((option) => (
          <article key={option.name} className="guide-option-card">
            <h3>{option.name}</h3>
            <p><strong>Choose it if:</strong> {option.choose}</p>
            <p><strong>Watch out for:</strong> {option.tradeoff}</p>
            {links[option.name] && <a className="mt-3 inline-block text-sm font-semibold underline" href={links[option.name]} rel="nofollow sponsored noopener" referrerPolicy="strict-origin-when-cross-origin" target="_blank">View on Amazon (paid link)</a>}
          </article>
        ))}
      </div>
      <div className="guide-editorial-details">
        <section className="guide-editorial-panel" aria-labelledby="before-buy-title">
          <h2 id="before-buy-title">Before you buy</h2>
          <ul>
            {editorial.checks.map((check) => <li key={check}>{check}</li>)}
          </ul>
        </section>
        <section className="guide-editorial-panel" aria-labelledby="buying-faq-title">
          <h2 id="buying-faq-title">Common buying questions</h2>
          <div className="guide-faq-list">
            {editorial.faq.map(({ question, answer }) => (
              <details key={question} className="guide-faq-item">
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
      <p className="guide-editorial-note">
        This is editorial buying advice, not a hands-on product test or a guarantee of current price or availability.
        {" "}<Link className="underline" href="/editorial-methodology">Read how we select products.</Link>
      </p>
    </section>
  );
}
