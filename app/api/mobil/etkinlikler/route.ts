import { GET as listSksEvents } from "@/app/api/sks-takvim/route";

export const dynamic = "force-dynamic";
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Cache-Control": "no-store",
};

export function OPTIONS() { return new Response(null, { status: 204, headers }); }

// Only public event fields are exposed. This route never carries account sessions.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = Number(url.searchParams.get("page") || 1);
  url.searchParams.set("page", String(Number.isSafeInteger(page) && page > 0 ? page : 1));
  const safePage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  try {
    const response = await listSksEvents();
    const result = await response.json() as { success: boolean; data?: Array<{
      id: string; title: string; club: string; day: string; end: string;
      time: string; place: string; type: string; detailsUrl: string;
    }> };
    if (!response.ok || !result.success) {
      return Response.json({ success: false, message: "Etkinlikler şu anda alınamıyor." }, { status: 503, headers });
    }
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit",
    }).format(new Date());
    const ordered = [...(result.data ?? [])].sort((first, second) =>
      Number(second.end >= today) - Number(first.end >= today)
      || first.day.localeCompare(second.day));
    return Response.json({
      success: true,
      data: ordered.slice((safePage - 1) * 20, safePage * 20).map((event) => ({
        id: event.id, title: event.title, theme: event.type,
        startsAt: event.day, endsAt: event.end, unit: event.club,
        type: event.type, place: event.place, time: event.time,
        detailsUrl: event.detailsUrl,
      })),
      pagination: { page: safePage, limit: 20, total: ordered.length,
        totalPages: Math.ceil(ordered.length / 20) },
    }, { headers });
  } catch {
    return Response.json({ success: false, message: "Etkinlikler şu anda alınamıyor." }, { status: 503, headers });
  }
}
