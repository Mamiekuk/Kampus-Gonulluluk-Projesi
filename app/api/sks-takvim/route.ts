import type { R2Bucket } from "@cloudflare/workers-types";
import { parseSksCalendar, SKS_CALENDAR_URL, SKS_REFRESH_MS, type SksCalendarSnapshot } from "@/lib/sks-calendar";

export const dynamic = "force-dynamic";

const cacheKey = "integrations/sks-event-calendar-v1.json";
let refreshInFlight: Promise<SksCalendarSnapshot> | null = null;

async function readSnapshot(bucket: R2Bucket): Promise<SksCalendarSnapshot | null> {
  const object = await bucket.get(cacheKey);
  if (!object) return null;
  try {
    const value = JSON.parse(await object.text()) as SksCalendarSnapshot;
    return Array.isArray(value.events) && Number.isFinite(Date.parse(value.fetchedAt)) ? value : null;
  } catch {
    return null;
  }
}

async function refreshSnapshot(bucket: R2Bucket): Promise<SksCalendarSnapshot> {
  const response = await fetch(SKS_CALENDAR_URL, {
    headers: { accept: "text/html" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`SKS takvimi HTTP ${response.status} döndürdü.`);
  const declaredSize = Number(response.headers.get("content-length") ?? 0);
  if (declaredSize > 12_000_000) throw new Error("SKS takvimi beklenenden büyük.");
  const html = await response.text();
  if (html.length > 12_000_000) throw new Error("SKS takvimi beklenenden büyük.");
  const snapshot = { fetchedAt: new Date().toISOString(), events: parseSksCalendar(html) };
  await bucket.put(cacheKey, JSON.stringify(snapshot), { httpMetadata: { contentType: "application/json" } });
  return snapshot;
}

export async function GET() {
  try {
    const { env } = await import("cloudflare:workers");
    const bucket = env.BUCKET as R2Bucket | undefined;
    if (!bucket) throw new Error("Takvim önbelleği kullanılamıyor.");
    const cached = await readSnapshot(bucket);
    let snapshot = cached;
    let stale = false;
    if (!cached || Date.now() - Date.parse(cached.fetchedAt) >= SKS_REFRESH_MS) {
      try {
        refreshInFlight ??= refreshSnapshot(bucket).finally(() => { refreshInFlight = null; });
        snapshot = await refreshInFlight;
      } catch (error) {
        console.error("SKS takvimi yenilenemedi.", error instanceof Error ? error.message : error);
        if (!cached) throw new Error("SKS takvimi alınamadı.");
        snapshot = cached;
        stale = true;
      }
    }
    if (!snapshot) throw new Error("Takvim verisi boş.");
    return Response.json({ success: true, data: snapshot.events, fetchedAt: snapshot.fetchedAt, stale, sourceUrl: SKS_CALENDAR_URL }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ success: false, message: "SKS etkinlik takvimi şu anda alınamıyor." }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
