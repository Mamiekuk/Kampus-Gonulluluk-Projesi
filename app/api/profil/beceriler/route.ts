import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  ensureAuthenticatedUser, getDatabase, studentDatabaseId, userDatabaseId,
} from "@/lib/organization-db";
import { hasInappropriateLanguage, INAPPROPRIATE_LANGUAGE_MESSAGE } from "@/lib/text-moderation";

type VerifiedEvent = { id: string; name: string; date: string };
type SavedSkill = { beceri: string; kaynak_etkinlik: string };

function cleanSkills(value: unknown) {
  return Array.isArray(value)
    ? [...new Set(value.filter((item): item is string => typeof item === "string")
        .map((item) => item.trim().slice(0, 60)).filter(Boolean))].slice(0, 8)
    : [];
}

async function verifiedEvents(db: Awaited<ReturnType<typeof getDatabase>>, studentId: string) {
  return db.prepare(
    `SELECT e.id, e.faaliyet_adi AS name, e.baslama_tarihi AS date
     FROM katilim_kayitlari kk
     JOIN gonullu_basvurulari gb
       ON gb.ogrenci_id = kk.ogrenci_id AND gb.etkinlik_id = kk.etkinlik_id
     JOIN etkinlikler e ON e.id = kk.etkinlik_id
     WHERE kk.ogrenci_id = ? AND gb.durum = 'ONAYLANDI'
       AND kk.gonulluluk_dakikasi > 0 AND kk.dogrulayan_id IS NOT NULL
     ORDER BY e.baslama_tarihi DESC LIMIT 30`,
  ).bind(studentId).all<VerifiedEvent>();
}

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ success: false, message: "Giriş yapmalısınız." }, { status: 401 });
  try {
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const studentId = studentDatabaseId(user);
    const events = await verifiedEvents(db, studentId);
    const rows = await db.prepare(
      `SELECT kb.beceri, e.faaliyet_adi AS kaynak_etkinlik
       FROM kullanici_becerileri kb
       JOIN etkinlikler e ON e.id = kb.kaynak_etkinlik
       JOIN katilim_kayitlari kk ON kk.etkinlik_id = e.id AND kk.ogrenci_id = ?
       JOIN gonullu_basvurulari gb
         ON gb.etkinlik_id = e.id AND gb.ogrenci_id = kk.ogrenci_id
       WHERE kb.kullanici_id = ? AND gb.durum = 'ONAYLANDI'
         AND kk.gonulluluk_dakikasi > 0 AND kk.dogrulayan_id IS NOT NULL
       ORDER BY kb.created_at DESC`,
    ).bind(studentId, userDatabaseId(user)).all<SavedSkill>();
    return Response.json({ success: true, data: { skills: rows.results, events: events.results } },
      { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ success: false, message: "Beceriler yüklenemedi." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ success: false, message: "Giriş yapmalısınız." }, { status: 401 });
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return Response.json({ success: false, message: "Geçersiz istek kaynağı." }, { status: 403 });
  }
  try {
    const body = await request.json() as Record<string, unknown>;
    const skills = cleanSkills(body.skills);
    const eventId = typeof body.eventId === "string" ? body.eventId.trim().slice(0, 160) : "";
    if (!eventId || skills.length < 2) {
      return Response.json({ success: false, message: "Doğrulanmış etkinlik ve en az iki beceri gerekli." }, { status: 400 });
    }
    if (skills.some(hasInappropriateLanguage)) {
      return Response.json({ success: false, message: INAPPROPRIATE_LANGUAGE_MESSAGE }, { status: 422 });
    }
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const events = await verifiedEvents(db, studentDatabaseId(user));
    if (!events.results.some((event) => event.id === eventId)) {
      return Response.json({ success: false, message: "Bu etkinlik için doğrulanmış katılım bulunamadı." }, { status: 403 });
    }
    await db.batch(skills.map((skill) => db.prepare(
      `INSERT INTO kullanici_becerileri (kullanici_id, beceri, kaynak_etkinlik)
       VALUES (?, ?, ?)
       ON CONFLICT(kullanici_id, beceri) DO UPDATE SET
         kaynak_etkinlik = excluded.kaynak_etkinlik`,
    ).bind(userDatabaseId(user), skill, eventId)));
    return Response.json({ success: true, data: { skills } });
  } catch {
    return Response.json({ success: false, message: "Beceriler kaydedilemedi." }, { status: 500 });
  }
}
