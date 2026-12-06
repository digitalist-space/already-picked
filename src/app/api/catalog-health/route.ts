import { revalidatePath, revalidateTag } from "next/cache";
import { CATALOG_CACHE_TAG, CATALOG_PATHS } from "@/lib/cache";
import { decideCatalogHealth, isNewYorkHour, type CatalogHealthState,
  type CatalogObservation } from "@/lib/catalogHealth";
import { getAllProductsForAdmin } from "@/lib/products";

export const runtime = "nodejs";
export const maxDuration = 60;

const NOINDEX_HEADERS = { "X-Robots-Tag": "noindex" };

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: NOINDEX_HEADERS });
}

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET || process.env.CATALOG_HEALTH_SECRET;
  return Boolean(secret && request.headers.get("authorization") === `Bearer ${secret}`);
}

async function receiver(payload: Record<string, unknown>) {
  const endpoint = process.env.GOOGLE_SHEETS_WEB_APP_URL;
  const token = process.env.GOOGLE_SHEETS_ADMIN_TOKEN;
  if (!endpoint || !token) throw new Error("Google Sheets receiver is not configured.");
  const response = await fetch(endpoint, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ token, ...payload }), cache: "no-store",
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.ok) throw new Error(result?.error || "Catalog receiver rejected the request.");
  return result;
}

async function verify(asins: string[]): Promise<CatalogObservation[]> {
  const endpoint = process.env.AMAZON_CATALOG_VALIDATOR_URL;
  const token = process.env.AMAZON_CATALOG_VALIDATOR_TOKEN;
  if (!endpoint || !token) {
    throw new Error("Authorized Amazon catalog validator is not configured.");
  }
  const response = await fetch(endpoint, {
    method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ asins }), cache: "no-store",
  });
  if (!response.ok) throw new Error(`Catalog validator returned ${response.status}; no products were changed.`);
  const body = await response.json() as { observations?: CatalogObservation[] };
  if (!Array.isArray(body.observations)) throw new Error("Catalog validator returned an invalid response.");
  const requested = new Set(asins);
  const allowed = new Set(["available", "missing", "mismatch", "temporary_error", "blocked", "unknown"]);
  return body.observations.flatMap((observation) => {
    const asin = String(observation?.asin || "").toUpperCase();
    if (!requested.has(asin) || !allowed.has(observation?.status)) return [];
    const verifiedAsin = String(observation.verifiedAsin || "").toUpperCase();
    if (observation.status === "available" && verifiedAsin && verifiedAsin !== asin) {
      return [{ ...observation, asin, verifiedAsin, status: "mismatch" as const,
        detail: observation.detail || `Validator resolved to different ASIN ${verifiedAsin}.` }];
    }
    return [{ ...observation, asin, verifiedAsin: verifiedAsin || undefined }];
  });
}

async function run(request: Request) {
  if (!authorized(request)) return json({ error: "Unauthorized." }, 401);
  const url = new URL(request.url);
  const dryRun = url.searchParams.get("dryRun") === "1";
  if (request.method === "GET" && !dryRun && !isNewYorkHour(new Date(), 10)) {
    return json({ ok: true, skipped: true,
      reason: "Outside the 10 AM America/New_York execution window." });
  }
  try {
    const products = await getAllProductsForAdmin();
    const activeOrHidden = products.filter((product) => product.asin && product.status !== "archived");
    const snapshot = await receiver({ action: "catalogHealthSnapshot" }) as {
      states?: CatalogHealthState[];
    };
    const states = new Map((snapshot.states || []).map((state) => [state.asin, state]));
    const structurallyInvalid = activeOrHidden.filter((product) => !/^[A-Z0-9]{10}$/.test(product.asin!.toUpperCase()));
    const valid = activeOrHidden.filter((product) => /^[A-Z0-9]{10}$/.test(product.asin!.toUpperCase()));
    const observations = [
      ...structurallyInvalid.map((product) => ({ asin: product.asin!, status: "mismatch" as const,
        detail: "Invalid ASIN format in catalog." })),
      ...await verify(valid.map((product) => product.asin!.toUpperCase())),
    ];
    const decisions = observations.map((observation) =>
      decideCatalogHealth(observation, states.get(observation.asin.toUpperCase())));

    let applied = null;
    if (!dryRun) {
      applied = await receiver({ action: "applyCatalogHealth", decisions,
        runDate: new Date().toISOString().slice(0, 10) });
      revalidateTag(CATALOG_CACHE_TAG, "max");
      CATALOG_PATHS.forEach((path) => revalidatePath(path));
    }
    return json({ ok: true, dryRun, checked: decisions.length,
      quarantines: decisions.filter((item) => item.action === "quarantine").length,
      restores: decisions.filter((item) => item.action === "restore").length,
      decisions, applied });
  } catch (error) {
    return json({ ok: false, error: error instanceof Error ? error.message : String(error) }, 503);
  }
}

export async function GET(request: Request) { return run(request); }
export async function POST(request: Request) { return run(request); }
