import assert from "node:assert/strict";
import test from "node:test";
import { EDITORIAL_GUIDES, getGuideEditorial } from "./guideEditorial.ts";
test("published editorial guides have distinct decisions, trade-offs and useful checks", () => {
  assert.equal(Object.keys(EDITORIAL_GUIDES).length, 15);
  for (const [slug, editorial] of Object.entries(EDITORIAL_GUIDES)) {
    assert.equal(getGuideEditorial(slug), editorial);
    assert.ok(editorial.intro.length >= 180, slug);
    assert.ok(editorial.options.length >= 3, slug);
    assert.equal(new Set(editorial.options.map((o) => o.name)).size, editorial.options.length, slug);
    assert.ok(editorial.options.every((o) => o.choose.length >= 30 && o.tradeoff.length >= 30), slug);
    assert.ok(editorial.checks.length >= 3 && editorial.faq.length >= 3, slug);
    assert.ok(editorial.faq.every((f) => f.question && f.answer), slug);
  }
  assert.ok(getGuideEditorial("plush-soft-fluffy-keychain-charms-for-bags-under-5"));
  assert.equal(getGuideEditorial("toString"), undefined);
});
