import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  ensureAuthenticatedUser,
  eventInsertStatement,
  getDatabase,
  studentDatabaseId,
} from "@/lib/organization-db";
import { hasInappropriateLanguage, INAPPROPRIATE_LANGUAGE_MESSAGE } from "@/lib/text-moderation";

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json(
      { success: false, message: "Değerlendirme yapmak için giriş yapmalısınız." },
      { status: 401 },
    );
  }
  try {
    const body = await request.json() as Record<string, unknown>;
    const eventSlug = clean(body.eventSlug, 120).replace(/[^a-z0-9-]/g, "");
    const eventName = clean(body.eventName, 180);
    const comment = clean(body.comment, 1200);
    const organizationScore = Math.round(Number(body.organizationScore));
    const environmentScore = Math.round(Number(body.environmentScore));
    if (
      !eventSlug ||
      !eventName ||
      comment.length > 0 ||
      organizationScore < 1 ||
      organizationScore > 5 ||
      environmentScore < 1 ||
      environmentScore > 5
    ) {
      return Response.json(
        { success: false, message: "Yalnızca yıldız puanı gönderin; yorum alanı kullanılmıyor." },
        { status: 400 },
      );
    }
    if (hasInappropriateLanguage(eventName)) {
      return Response.json(
        { success: false, message: INAPPROPRIATE_LANGUAGE_MESSAGE },
        { status: 422 },
      );
    }
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const eventId = user.isTest ? `test-event:student:${eventSlug}` : `public-event:${eventSlug}`;
    await db.batch([
      eventInsertStatement(db, { id: eventId, slug: eventSlug, name: user.isTest ? `TEST · ${eventName}` : eventName }),
      db.prepare(
        `INSERT INTO etkinlik_degerlendirmeleri (
          id, ogrenci_id, etkinlik_id, organizasyon_puani, ortam_puani, yorum, anonim
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(ogrenci_id, etkinlik_id) DO UPDATE SET
          organizasyon_puani = excluded.organizasyon_puani,
          ortam_puani = excluded.ortam_puani,
          yorum = excluded.yorum,
          anonim = excluded.anonim,
          created_at = CURRENT_TIMESTAMP`,
      ).bind(
        `feedback:${user.id}:${eventSlug}`,
        studentDatabaseId(user),
        eventId,
        organizationScore,
        environmentScore,
        "",
        0,
      ),
    ]);
    return Response.json({
      success: true,
      message: "Yıldız puanlarınız kaydedildi.",
    });
  } catch {
    return Response.json(
      { success: false, message: "Değerlendirme kaydedilemedi." },
      { status: 500 },
    );
  }
}
