import test from "node:test";
import assert from "node:assert/strict";
import { canonicalAmazonUrl, decideCatalogHealth, isNewYorkHour } from "./catalogHealth.ts";

test("temporary errors and blocks never quarantine", () => {
  for (const status of ["temporary_error", "blocked", "unknown"] as const) {
    const result = decideCatalogHealth({ asin: "B012345678", status }, {
      asin: "B012345678", productStatus: "active",
      lastObservation: "missing", consecutiveConfirmedInvalid: 1,
    });
    assert.equal(result.action, "none");
    assert.equal(result.nextConsecutiveConfirmedInvalid, 1);
  }
});

test("requires two matching authoritative confirmations", () => {
  const first = decideCatalogHealth({ asin: "B012345678", status: "missing" });
  assert.equal(first.action, "none");
  const second = decideCatalogHealth({ asin: "B012345678", status: "missing" }, {
    asin: "B012345678", productStatus: "active",
    lastObservation: first.status,
    consecutiveConfirmedInvalid: first.nextConsecutiveConfirmedInvalid,
  });
  assert.equal(second.action, "quarantine");
});

test("a verified item can restore a health-quarantined listing", () => {
  const result = decideCatalogHealth({ asin: "B012345678", status: "available" }, {
    asin: "B012345678", productStatus: "hidden",
    lastObservation: "missing", consecutiveConfirmedInvalid: 2,
  });
  assert.equal(result.action, "restore");
});

test("invalid catalog ASIN is quarantined without a network request", () => {
  assert.equal(decideCatalogHealth({ asin: "bad", status: "unknown" }).action, "quarantine");
});

test("canonical URL retains the verified ASIN and affiliate tag", () => {
  assert.equal(canonicalAmazonUrl("b012345678", "already-20"),
    "https://www.amazon.com/dp/B012345678?tag=already-20&linkCode=ll1");
});

test("10 AM New York follows daylight saving time", () => {
  assert.equal(isNewYorkHour(new Date("2026-01-15T15:00:00Z"), 10), true);
  assert.equal(isNewYorkHour(new Date("2026-07-15T14:00:00Z"), 10), true);
  assert.equal(isNewYorkHour(new Date("2026-01-15T14:00:00Z"), 10), false);
  assert.equal(isNewYorkHour(new Date("2026-07-15T15:00:00Z"), 10), false);
});
