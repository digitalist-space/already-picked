# Corrections Inbox — Supabase deployment
The existing public submission form and authenticated /admin inbox now use private PostgreSQL functions rather than Redis. Reports never go to Google Analytics, GitHub issues or Google Sheets.

## Configure production
1. In https://supabase.com/dashboard choose a dedicated AlreadyPicked project. Do not use Social Exchange or another project. If creating a project requires a paid plan, obtain approval first.
2. In its SQL Editor, run the full migration `supabase/migrations/20261206090000_corrections_inbox.sql` once. It creates a private schema, three RLS-enabled tables and five RPC functions restricted to the service_role. No anonymous/authenticated direct access. Enable the Data API for the public schema (the RPCs live there; tables stay in the private schema).
3. In Vercel AlreadyPicked project settings, set these **server-only** Production environment variables:
   - ALREADYPICKED_SUPABASE_URL: the dedicated project's https://PROJECT_REF.supabase.co URL
   - ALREADYPICKED_SUPABASE_SECRET_KEY: its sb_secret_ key (legacy service_role JWT also supported)
   - ALREADYPICKED_CORRECTIONS_HASH_SECRET: an independent random secret of at least 32 characters (e.g. openssl rand -hex 32)
   - Keep THEMECART_ADMIN_KEY as configured.
   Never paste secret values into chat, commit them, or prefix them NEXT_PUBLIC. Use separate credentials for any preview project.
4. If the old Redis configuration was ever activated, check it for reports and back them up/migrate them before switching production; do not delete that database or its records. No migration of existing Redis records is performed automatically.
5. Redeploy after the variables and SQL are configured. With analytics disabled, submit one clearly labeled QA report, sign in at /admin, confirm it appears in New, move to In Review and Resolved, then delete the QA report. Check an unauthorized admin request is rejected. Only then mark production integration operational.

## Controls and verification
The migration serializes submissions to enforce the 5,000-record capacity, hourly network/global limits and 24-hour deduplication, and uses row locks for status transitions. Expired rate and deduplication rows are removed on subsequent submissions; there is no independent scheduled cleanup. Closed records can be deleted by admins. Browser CI uses a gated local fixture; code CI runs SQL against disposable PostgreSQL with API roles and verifies the workflow. Neither establishes production Supabase provisioning or real REST connectivity. Missing configuration fails closed. Refer to https://supabase.com/docs/guides/getting-started/api-keys and https://supabase.com/docs/guides/database/functions.

## Troubleshooting
The authenticated inbox displays safe configuration and API error categories without returning raw provider messages or credential values. The public submission form retains its generic error. Both the project origin and its standard /rest/v1 URL are accepted. Verify RPC permissions using `set role service_role; select public.ap_corrections_counts(); reset role;` in the dedicated SQL Editor. Never grant anonymous access to private tables or RPCs.
