# Shopping growth and editorial operations
- Gift Finder matches actual curated listings and guide intent, not live prices. Bundles are planning allocations.
- Public share links contain product IDs only; private notes remain local.
- The editorial dashboard at /admin uses the existing THEMECART_ADMIN_KEY. It can inspect curation reports, validate and export edits, new guides and product evidence. Configure ALREADYPICKED_EDITORIAL_GITHUB_TOKEN (fine-grained, only this repository, contents and pull requests write) to enable review PR creation. No direct main writes or Google Sheets changes. Review all drafts and CI before merging.
- New guides require original text, distinct options, five use-case angles, and valid intent metadata. New editorial-only pages do not invent product references; a matching published workbook guide is required to populate products.
- Verified product facts require exact identity, source and date. Photos require separately documented rights and local files. Historical retailer prices/ratings stay disabled.
- Configure ALREADYPICKED_NEWSLETTER_SIGNUP_URL with an actual opt-in provider and separately arrange a weekly digest; /feed.xml is available without subscriptions.
- Vertical PNG guide graphics are available at /pin/[slug]. Pinterest posting and Search Console property verification require the operator's account.
- GitHub Actions runs daily quality checks and desktop/mobile browser audits. Reports flag missing evidence, malformed links, published page availability, possible recent US CPSC recall matches, accessibility violations, and basic lab navigation/paint/shift metrics. No recall clearance or field Core Web Vitals claim; Amazon listing availability needs authorized data. Inspect dependency-audit.json for production dependency advisories.
- Amazon reapplication and authorization for product photography remain external prerequisites.
