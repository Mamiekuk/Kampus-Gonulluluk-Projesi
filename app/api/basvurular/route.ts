import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  ensureAuthenticatedUser,
  eventInsertStatement,
  getDatabase,
  studentDatabaseId,
} from "@/lib/organization-db";

function clean(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json({ success: false, message: "Başvuru yapmak için öğrenci hesabınızla giriş yapın." }, { status: 401 });
  }

  try {
    const body = await request.json() as Record<string, unknown>;
    const eventSlug = clean(body.eventSlug, 120).replace(/[^a-z0-9-]/g, "");
    const eventName = clean(body.eventName, 180);
    const motivation = clean(body.motivation, 2000);
    if (!eventSlug || !eventName || motivation.length < 30) {
      return Response.json({ success: false, message: "Etkinlik ve motivasyon bilgileri eksik." }, { status: 400 });
    }

    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const eventId = `public-event:${eventSlug}`;
    await db.batch([
      eventInsertStatement(db, { id: eventId, slug: eventSlug, name: eventName }),
      db.prepare(
        `INSERT INTO gonullu_basvurulari (
          id, ogrenci_id, etkinlik_id, motivasyon_notu, durum
        ) VALUES (?, ?, ?, ?, 'DEGERLENDIRMEDE')
        ON CONFLICT(ogrenci_id, etkinlik_id) DO UPDATE SET
          motivasyon_notu = excluded.motivasyon_notu,
          durum = 'DEGERLENDIRMEDE',
          basvuru_tarihi = CURRENT_TIMESTAMP`,
      ).bind(`application:${user.id}:${eventSlug}`, studentDatabaseId(user), eventId, motivation),
    ]);

    return Response.json({ success: true, message: "Başvurunuz organizatöre iletildi." }, { status: 201 });
  } catch {
    return Response.json({ success: false, message: "Başvuru kaydedilemedi. Lütfen yeniden deneyin." }, { status: 500 });
  }
}
