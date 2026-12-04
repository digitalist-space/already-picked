import assert from "node:assert/strict";
import test from "node:test";
import { activeAssociateTag, buildAmazonUrl, isCatalogEnabled, editorialShopLinks } from "./affiliate.ts";
test("retired tag cannot be used, including case and whitespace variants", () => {
  assert.equal(activeAssociateTag(" DIGITALIST0D-20 "), "");
  assert.equal(buildAmazonUrl("B012345678", "digitalist0d-20"), "https://www.amazon.com/dp/B012345678");
});
test("a new well-formed US tag produces a tagged link; invalid input fails closed", () => {
  assert.equal(buildAmazonUrl("B012345678", "example-20"), "https://www.amazon.com/dp/B012345678?tag=example-20&linkCode=ll1");
  assert.equal(buildAmazonUrl("bad/asin", "example-20"), "#");
  assert.equal(activeAssociateTag("abc&foo=bar-20"), "");
});
test("catalog needs explicit verification and a nonretired tag", () => {
  assert.equal(isCatalogEnabled({}), false);
  assert.equal(isCatalogEnabled({ AMAZON_ASSOCIATE_TAG:"example-20" }), false);
  assert.equal(isCatalogEnabled({ AMAZON_CATALOG_VERIFIED:"true", AMAZON_ASSOCIATE_TAG:"digitalist0d-20" }), false);
  assert.equal(isCatalogEnabled({ AMAZON_CATALOG_VERIFIED:"true", AMAZON_ASSOCIATE_TAG:"example-20" }), true);
});

test("editorial links work without catalog data and require the assigned tag and exact destination", () => {
  const config = JSON.stringify({ guide: {
    light: "https://www.amazon.com/s?k=book+light&tag=example-20",
    wrong: "https://www.amazon.com/s?k=book+light&tag=digitalist0d-20",
    fake: "https://www.amazon.com.evil.test/s?k=book+light&tag=example-20",
    repeated: "https://www.amazon.com/s?k=book+light&tag=example-20&tag=other-20",
    malformed: "not a URL",
    product: "https://www.amazon.com/dp/B012345678?tag=example-20"
  }});
  const links = editorialShopLinks("guide", config, "example-20");
  assert.deepEqual(Object.keys(links), ["light", "product"]);
  assert.equal(Object.keys(editorialShopLinks("guide", config, "digitalist0d-20")).length, 0);
  assert.equal(Object.keys(editorialShopLinks("guide", "{", "example-20")).length, 0);
  assert.equal(Object.keys(editorialShopLinks("toString", config, "example-20")).length, 0);
});
