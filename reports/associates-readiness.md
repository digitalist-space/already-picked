# Associates reapplication readiness

## Current changes
- Fourteen publicly listed guides receive original independent category-specific advice, three distinct purchase paths with trade-offs, buying checks and three FAQs.
- Editorial-only public site is the safe default. Existing guide URLs are retained; home, guide, products, compare, admin and sitemap routes avoid displaying unverified retailer content. Editorial publications are currently independent from the Sheet's product guide status; change the editorial registry to withdraw an editorial article.
- A single environment tag is used; retired digitalist0d-20 and Sheet overrides cannot control outbound links. No sample catalog fallback.
- Existing curation code is preserved. No fake hands-on claims. Removed unsupported in-stock assertion in structured data.
- About and methodology pages clarify research limitations.

## Blocking data audit before re-enabling retailer content
Source code shows Google Sheets Products, Landing Pages and Page Products, not an authenticated retailer API or timestamped provenance. Source and licensing of the stored titles, descriptions, image URLs, reviews, ratings and prices are unverified. Amazon's program content license terminates on closure; display is paused, not a certification of rights. Owner must inventory and remove/destroy any content whose license ended, including Sheet, CSV, cached or historical copies as required. Do not delete data indiscriminately: preserve independently owned editorial material and consult Amazon about any required retention. Do not scrape or republish retailer data without authorization.

Review https://affiliate-program.amazon.com/help/operating/policies for licensing, permitted review/rating links, image caching, freshness and pricing disclosures. Before enabling catalog:
1. Verify provenance and rights for every public field and remove unlicensed retailer content.
2. Implement authorized source and required refresh/timestamp/disclaimer behavior; verify current price/stock and product image rules. No automatic InStock assertion. Avoid client-side caching of licensed content.
3. Confirm guide product rows and affiliate links, substantiate each recommendation, and verify comparison UI and filter logic; manual review of cluster winners is required. Product-type trade-offs are not SKU-level testing.
4. Apply to Amazon using https://www.alreadypicked.com/ only if that is the actual referral site. Obtain a new assigned tag; configure AMAZON_ASSOCIATE_TAG. Do not use the retired tag.
5. Only after verification set AMAZON_CATALOG_VERIFIED=true, then redeploy and inspect home, all guide URLs, catalog, compare, structured data and links. The flag is an operator attestation, not a compliance validator. Consider serving independently sourced product records separately from licensed retailer data; the current gate does not implement a new authorized provider.
6. Review actual pages and original editorial advice before applying; approval is not guaranteed. Payment/tax settings are separate.

## Test commands
npm test; npm run typecheck; npm run lint; npm run build. Run with both disabled and (using a licensed or synthetic test fixture only) enabled configuration. Verify no product data leaks in editorial-only HTML or client payloads, and run the existing curation dry run using permitted data.

## Independent editorial text links
Amazon documents that links to search results and individual products can earn commissions: https://affiliate-program.amazon.com/help/node/topic/GWJ4AHCH7U5LCL86 and https://affiliate-program.amazon.com/help/node/topic/GJMMT7G4C8K4Y3AY.
After a new application issues a tag, use SiteStripe to generate full tagged URLs for carefully selected search results or independently researched product pages. Configure AMAZON_ASSOCIATE_TAG and AMAZON_EDITORIAL_LINKS_JSON (server env; no secrets in source). Example JSON shape, with placeholders to replace with the actual assigned tag and SiteStripe link:
```json
{"book-lover-gifts-and-reading-accessories-under-15":{"Clip-on book light":"https://www.amazon.com/s?k=clip-on+book+light&tag=example-20"}}
```
The key must match the exact guide slug and authored option name. Only explicit full HTTPS Amazon.com product or search links matching the new tag are accepted; shortlinks, mismatched tags and unknown options are not rendered. Test the actual links with Amazon's tools before using them. Disclosure is adjacent to the links. This lets the editorial site participate without restoring unverified catalog data; keep AMAZON_CATALOG_VERIFIED false until separate provenance and freshness work is completed. Three legitimate qualifying purchases within 180 days are required for review; personal purchases do not count. Do not artificially generate purchases or clicks.

## Production follow-up — December 4, 2026
- PR #3 merged into main; Vercel production deployment reported success. Public homepage, About, methodology, Book Lover and NeeDoh pages verified by public text retrieval. No active affiliate links or retailer cards on sampled pages. This is not a visual/browser-interaction test.
- Live catalog workbook audit: 1,176 rows with IDs; all 1,176 contain Amazon image URLs, 1,175 contain prices and 1,139 contain ratings. The 51-column schema has date_added but no source/license/fetched_at fields. The 15 published guide rows have blank affiliate tags and no hero image; the extra published Plush Bag Charms guide was missing from the original editorial registry and is now included. No workbook data changed.
- Added a privacy disclosure and default-off, visitor-controlled analytics; preserved GA4 configuration only after opt-in. Removed noreferrer from Amazon links while retaining noopener and a strict-origin-when-cross-origin referrer policy, so Amazon can identify the referring origin.
- Amazon Participation Requirements §§ 3(e), 6(t), 6(v), and IP License §§ 1–2: review privacy choices, authorized review links, recognizable referral origin, removal of terminated-license content, and authorized data refresh. Price display also requires Amazon-served data or approved API. Do not reactivate the Sheet catalog until these conditions are met.
- Owner action: identify exactly how retailer data was obtained, what rights exist, and remove/destroy terminated-license Program Content from workbook, source files, reports, caches and other retained copies as applicable. The audit establishes lack of provenance, not that every field was obtained under an Amazon license. Do not delete independently owned content on that assumption. Check workbook sharing/published CSV and revoke unnecessary public access while catalog is paused.
- Reapplication requires a new tag and individually verified SiteStripe links; do not use personal orders or solicit purchases from friends, relatives, employees, contractors or business relations. Amazon alone decides whether content is sufficiently robust. Review privacy policy with actual operator/hosting settings and applicable law.
