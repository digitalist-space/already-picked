This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Daily catalog health reconciliation

`/api/catalog-health` runs daily at 10:00 AM America/New_York. Because Vercel
cron uses UTC, `vercel.json` invokes it at both 14:00 and 15:00 UTC and the
route accepts only the invocation that is 10:00 AM in New York. This keeps the
local time stable across daylight-saving changes.
It reads active and quarantined products from the Google Sheets catalog and
checks valid ASINs through the configured authorized catalog validator. The
validator contract is:

```json
// POST request
{ "asins": ["B012345678"] }

// response
{
  "observations": [
    {
      "asin": "B012345678",
      "status": "available",
      "verifiedAsin": "B012345678",
      "detail": "optional provider evidence"
    }
  ]
}
```

Allowed statuses are `available`, `missing`, `mismatch`, `temporary_error`,
`blocked`, and `unknown`. Only an authorized provider's repeated `missing` or
`mismatch` result is evidence of invalidity. HTML, CAPTCHA, access-denied,
timeouts, throttling, and other bot blocks must be returned as `blocked` or
`temporary_error`; they never unpublish a product.

Two matching confirmed-invalid daily observations quarantine an active product
by changing its Sheet status to `hidden`. This removes it from all guides and
catalog views without deleting the product or its guide mappings. A later
verified `available` result restores a product quarantined by this process.
Every observation and mutation is appended to the `Catalog Health Audit` Sheet
tab with the prior status, new status, evidence, and reason. Repeating a run on
the same date is idempotent.

Public Amazon URLs are already rebuilt at render time as canonical
`https://www.amazon.com/dp/{ASIN}` links with the configured Associate tag;
the health job never invents or substitutes another ASIN. A provider response
that resolves an item to a different ASIN is treated as a mismatch, not a
replacement.

Required production variables are `CRON_SECRET`,
`AMAZON_CATALOG_VALIDATOR_URL`, `AMAZON_CATALOG_VALIDATOR_TOKEN`,
`GOOGLE_SHEETS_WEB_APP_URL`, `GOOGLE_SHEETS_ADMIN_TOKEN`, and
`GOOGLE_SHEET_WORKBOOK_ID`. Before enabling the schedule, deploy the current
`google-apps-script/Code.gs` into the existing Apps Script Web App and configure
an authorized validator. Run a non-mutating check with:

```bash
CATALOG_HEALTH_BASE_URL=https://www.alreadypicked.com npm run catalog-health:dry-run
```
