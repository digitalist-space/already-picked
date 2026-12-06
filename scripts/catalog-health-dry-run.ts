const baseUrl = process.env.CATALOG_HEALTH_BASE_URL || "http://localhost:3000";
const secret = process.env.CATALOG_HEALTH_SECRET || process.env.CRON_SECRET;
if (!secret) throw new Error("Set CATALOG_HEALTH_SECRET or CRON_SECRET.");

const response = await fetch(`${baseUrl}/api/catalog-health?dryRun=1`, {
  headers: { authorization: `Bearer ${secret}` },
});
console.log(JSON.stringify(await response.json(), null, 2));
if (!response.ok) process.exitCode = 1;

export {};
