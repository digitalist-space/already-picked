import type { Product } from "./types";
import { activeAssociateTag, buildAmazonUrl } from "./affiliate.ts";
import { editorialBestFor } from "./guideCuration.ts";
import { productIdentity } from "./productIdentity.ts";
import reviewedCopy from "../../data/reviewed-product-editorial.json" with {type:"json"};

// Explicit allowlist, never pass a raw Product to a public client component.
// Names identify the selected listing; no seller descriptions, images, prices,
// ratings, review counts, discounts, or unverified specifications are exposed.
export type CuratedPick = {
  id: string;
  name: string;
  kind?: string;
  description?: string;
  check?: string;
  type: string;
  category: string;
  useCase: string;
  href: string;
  paid: boolean;
  guides: { slug: string; title: string }[];
};

function clean(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
export function publicCuratedPick(product: Product, guide: { slug: string; title: string }, configuredTag?: string): CuratedPick | undefined {
  const asin = product.asin?.trim().toUpperCase();
  if (!asin || !/^[A-Z0-9]{10}$/.test(asin) || product.status === "hidden" || product.status === "archived") return undefined;
  const type = clean(product.subcategory || product.category || "Product");
  // Do not use the ranking-generated "best", "popular" or "budget" badges.
  const useCase = clean(editorialBestFor(product).replace(/^(?:Best|Most popular)\s+/i,""));
  const identity=Object.hasOwn(reviewedCopy,asin)?reviewedCopy[asin as keyof typeof reviewedCopy]:productIdentity(product.title,type);
  return { id: asin, ...identity, type,
    category: clean(product.category || "Other"), useCase: useCase || type,
    href: buildAmazonUrl(asin, configuredTag), paid: Boolean(activeAssociateTag(configuredTag)),
    guides: [guide] };
}

export function mergeCuratedPicks(picks: CuratedPick[]): CuratedPick[] {
  const byId = new Map<string, CuratedPick>();
  for (const pick of picks) {
    const previous = byId.get(pick.id);
    if (!previous) byId.set(pick.id, { ...pick, guides: [...pick.guides] });
    else for (const guide of pick.guides) {
      if (!previous.guides.some((g) => g.slug === guide.slug)) previous.guides.push(guide);
    }
  }
  return [...byId.values()].sort((a,b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

export function selectedCuratedPicks(picks: CuratedPick[], ids: unknown): CuratedPick[] {
  if (typeof ids !== "string") return [];
  const requested = [...new Set(ids.split(",").map((id) => id.toUpperCase()).filter((id) => /^[A-Z0-9]{10}$/.test(id)))].slice(0,4);
  return requested.flatMap((id) => {
    const pick = picks.find((p) => p.id === id);
    return pick ? [pick] : [];
  });
}
