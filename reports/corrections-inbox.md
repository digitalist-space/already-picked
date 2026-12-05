# Corrections Inbox deployment
The public form submits to POST /api/corrections. The authenticated dashboard loads /api/admin/corrections after the existing admin authentication and can filter, count, review, resolve, dismiss, and permanently delete closed reports. No spreadsheet changes, public GitHub issues, or analytics requirement. The form returns a clear error if storage is unavailable.

## Required production configuration
1. Create a dedicated private Upstash Redis database (or a compatible authenticated Redis REST endpoint supporting EVAL). Do not use a public repository as a database.
2. In Vercel → AlreadyPicked → Settings → Environment Variables, set **ALREADYPICKED_CORRECTIONS_REDIS_URL** to the HTTPS REST endpoint and **ALREADYPICKED_CORRECTIONS_REDIS_TOKEN** to the server-only write-capable REST token. Never prefix with NEXT_PUBLIC or paste tokens into chat or commit them. Keep the existing THEMECART_ADMIN_KEY configured.
3. Redeploy. Verify using a test report with analytics off; log in at /admin, inspect the inbox, move the report through In Review and Resolved, then delete the closed test report.
4. Monitor storage utilization and remove closed reports when no longer required. The inbox caps at 5,000 records rather than silently losing reports; per-network and global hourly limits and 24-hour duplicate detection are atomic. Network identifiers are keyed hashes with one-hour expiration, not included in report records. The Redis provider may process technical request data.

Local CI uses an explicitly gated in-memory fixture only (CI=true, QA fixture enabled, non-Vercel). It is not production storage. CI also executes the actual Lua scripts against an ephemeral Redis database. Production REST transport requires integration verification with actual credentials. See https://upstash.com/docs/redis/features/restapi for REST configuration. 
