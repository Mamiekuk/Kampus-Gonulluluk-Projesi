import type { R2Bucket } from "@cloudflare/workers-types";
import { COMMUNITY_REFRESH_MS, parseRteuCommunities, rteuCommunitySource, type CommunitySnapshot } from "@/lib/rteu-communities";

export const dynamic = "force-dynamic";

const cacheKey = "integrations/sks-communities-v1.json";
let refreshInFlight: Promise<CommunitySnapshot> | null = null;

async function readSnapshot(bucket: R2Bucket): Promise<CommunitySnapshot | null> {
  const object = await bucket.get(cacheKey);
  if (!object) return null;
  try {
    const value = JSON.parse(await object.text()) as CommunitySnapshot;
    return Array.isArray(value.communities) && value.communities.length >= 100 && Number.isFinite(Date.parse(value.fetchedAt)) ? value : null;
  } catch { return null; }
}

async function refreshSnapshot(bucket: R2Bucket): Promise<CommunitySnapshot> {
  const response = await fetch(rteuCommunitySource, {
    headers: { accept: "text/html" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`SKS topluluk listesi HTTP ${response.status} döndürdü.`);
  const declaredSize = Number(response.headers.get("content-length") ?? 0);
  if (declaredSize > 4_000_000) throw new Error("SKS topluluk listesi beklenenden büyük.");
  const html = await response.text();
  if (html.length > 4_000_000) throw new Error("SKS topluluk listesi beklenenden büyük.");
  const parsed = parseRteuCommunities(html);
  const snapshot = { fetchedAt: new Date().toISOString(), ...parsed };
  await bucket.put(cacheKey, JSON.stringify(snapshot), { httpMetadata: { contentType: "application/json" } });
  return snapshot;
}

export async function GET() {
  try {
    const { env } = await import("cloudflare:workers");
    const bucket = env.BUCKET as R2Bucket | undefined;
    if (!bucket) throw new Error("Topluluk önbelleği kullanılamıyor.");
    const cached = await readSnapshot(bucket);
    let snapshot = cached;
    let stale = false;
    if (!cached || Date.now() - Date.parse(cached.fetchedAt) >= COMMUNITY_REFRESH_MS) {
      try {
        refreshInFlight ??= refreshSnapshot(bucket).finally(() => { refreshInFlight = null; });
        snapshot = await refreshInFlight;
      } catch (error) {
        console.error("SKS topluluk listesi yenilenemedi.", error instanceof Error ? error.message : error);
        if (!cached) throw error;
        stale = true;
      }
    }
    if (!snapshot) throw new Error("Topluluk listesi boş.");
    return Response.json({ success: true, data: snapshot.communities, fetchedAt: snapshot.fetchedAt, sourceUpdated: snapshot.sourceUpdated, stale, sourceUrl: rteuCommunitySource }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ success: false, message: "SKS topluluk listesi şu anda alınamıyor." }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
