import newGuides from "../../data/editorial-new-guides.json" with {type:"json"};
// Original, locally hosted conceptual illustrations, not photographs of listings.
const ARTWORK_SLUGS = new Set([
  "best-iphone-duo-cases",
  "book-lover-gifts-and-reading-accessories-under-15",
  "compact-card-and-party-games-under-10-stocking-stuffers",
  "reading-lights-and-book-accessories",
  "small-lego-and-creative-gifts-under-20",
  "needoh-sensory-toys-under-25",
  "small-puzzles-and-brainteasers-under-10",
  "mini-craft-kits-crochet-embroidery-watercolor-under-25",
  "desk-and-coworker-stocking-stuffers-under-15",
  "handmade-crochet-animals-positivity-under-5",
  "handmade-natural-cotton-coasters-under-10",
  "incense-holders-made-with-natural-materials-under-10",
  "customizable-cutest-bag-charms-under-10",
  "wallet-style-iphone-17-leather-cases-for-men",
  "plush-soft-fluffy-keychain-charms-for-bags-under-5"
]);
export function guideArtwork(slug: string): string | undefined {
  return (ARTWORK_SLUGS.has(slug)||Object.hasOwn(newGuides,slug)) ? "/guide-art/" + slug + ".svg" : undefined;
}
