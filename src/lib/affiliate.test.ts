import assert from "node:assert/strict";
import test from "node:test";
import { activeAssociateTag, buildAmazonUrl, isCatalogEnabled } from "./affiliate.ts";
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
