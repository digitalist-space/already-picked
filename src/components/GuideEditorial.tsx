import Link from "next/link";
import type { GuideEditorial as Editorial } from "@/lib/guideEditorial";

export default function GuideEditorial({ editorial }: { editorial: Editorial }) {
  return (
    <section className="guide-about space-y-7" aria-labelledby="buying-advice-title">
      <div>
        <p className="eyebrow">The AlreadyPicked buying approach</p>
        <h2 id="buying-advice-title">Start with the right type</h2>
        <p>{editorial.intro}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {editorial.options.map((option) => (
          <article key={option.name} className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="font-semibold">{option.name}</h3>
            <p className="mt-2 text-sm leading-6"><strong>Choose it if:</strong> {option.choose}</p>
            <p className="mt-2 text-sm leading-6"><strong>Watch out for:</strong> {option.tradeoff}</p>
          </article>
        ))}
      </div>
      <div>
        <h2 className="mb-3 text-xl font-semibold">Before you buy</h2>
        <ul className="list-disc space-y-2 pl-5">
          {editorial.checks.map((check) => <li key={check}>{check}</li>)}
        </ul>
      </div>
      <div>
        <h2 className="mb-3 text-xl font-semibold">Common buying questions</h2>
        <dl className="space-y-4">
          {editorial.faq.map(({ question, answer }) => (
            <div key={question}>
              <dt className="font-semibold">{question}</dt>
              <dd className="mt-1 leading-6">{answer}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300">
        This is editorial buying advice, not a hands-on product test or a guarantee of current price or availability.
        {" "}<Link className="underline" href="/editorial-methodology">Read how we select products.</Link>
      </p>
    </section>
  );
}
