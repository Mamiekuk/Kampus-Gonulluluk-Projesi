import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  ensureAuthenticatedUser,
  eventInsertStatement,
  getDatabase,
  userDatabaseId,
} from "@/lib/organization-db";
import { storyEventOptions } from "@/lib/story-content";

type BucketBinding = import("@cloudflare/workers-types").R2Bucket;
type DatabaseBinding = import("@cloudflare/workers-types").D1Database;

async function getBucket(): Promise<BucketBinding> {
  const { env } = await import("cloudflare:workers");
  if (!env.BUCKET) throw new Error("Medya depolama bağlantısı kullanılamıyor.");
  return env.BUCKET;
}

function clean(value: FormDataEntryValue | null, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function cleanupExpiredStories(
  db: DatabaseBinding,
  bucket: BucketBinding,
  nowIso: string,
) {
  const expired = await db.prepare(
    `SELECT id, r2_yolu FROM medya_icerikleri
     WHERE tur = 'HIKAYE' AND expires_at IS NOT NULL AND expires_at <= ?
     ORDER BY expires_at ASC LIMIT 50`,
  ).bind(nowIso).all<{ id: string; r2_yolu: string }>();

  const removableIds: string[] = [];
  for (const row of expired.results) {
    try {
      await bucket.delete(row.r2_yolu);
      removableIds.push(row.id);
    } catch {
      // Depolama geçici olarak erişilemiyorsa bir sonraki istekte yeniden denenir.
    }
  }
  if (removableIds.length) {
    await db.batch(
      removableIds.map((id) =>
        db.prepare("DELETE FROM medya_icerikleri WHERE id = ? AND tur = 'HIKAYE'").bind(id),
      ),
    );
  }
}

export async function GET(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json(
      { success: false, message: "Kampüs hikâyelerini görmek için giriş yapmalısınız." },
      { status: 401 },
    );
  }

  try {
    const url = new URL(request.url);
    const mediaId = url.searchParams.get("media");
    const db = await getDatabase();
    const bucket = await getBucket();
    const nowIso = new Date().toISOString();

    if (mediaId) {
      const media = await db.prepare(
        `SELECT r2_yolu FROM medya_icerikleri
         WHERE id = ? AND tur = 'HIKAYE' AND expires_at > ? LIMIT 1`,
      ).bind(mediaId, nowIso).first<{ r2_yolu: string }>();
      if (!media?.r2_yolu) {
        await cleanupExpiredStories(db, bucket, nowIso);
        return new Response("Hikâye bulunamadı veya süresi doldu.", { status: 404 });
      }
      const object = await bucket.get(media.r2_yolu);
      if (!object) return new Response("Hikâye görseli bulunamadı.", { status: 404 });
      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set("etag", object.httpEtag);
      headers.set("cache-control", "private, no-store");
      return new Response(object.body, { headers });
    }

    await ensureAuthenticatedUser(db, user);
    await cleanupExpiredStories(db, bucket, nowIso);
    const rows = await db.prepare(
      `SELECT m.id, m.aciklama, m.expires_at, m.created_at,
        e.faaliyet_adi, u.ad_soyad
       FROM medya_icerikleri m
       JOIN etkinlikler e ON e.id = m.etkinlik_id
       JOIN kullanicilar u ON u.id = m.yukleyen_id
       WHERE m.tur = 'HIKAYE' AND m.expires_at > ?
       ORDER BY m.created_at DESC LIMIT 24`,
    ).bind(nowIso).all<Record<string, unknown>>();

    return Response.json({
      success: true,
      data: {
        stories: rows.results.map((row) => ({
          id: String(row.id),
          eventName: String(row.faaliyet_adi),
          author: String(row.ad_soyad),
          caption: row.aciklama ? String(row.aciklama) : "Kampüsten yeni bir gönüllülük anı.",
          mediaUrl: `/api/hikayeler?media=${encodeURIComponent(String(row.id))}`,
          expiresAt: String(row.expires_at),
          createdAt: String(row.created_at),
        })),
      },
    });
  } catch {
    return Response.json(
      { success: false, message: "Kampüs hikâyeleri yüklenemedi." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json(
      { success: false, message: "Hikâye eklemek için giriş yapmalısınız." },
      { status: 401 },
    );
  }

  let uploadedKey = "";
  let bucket: BucketBinding | null = null;
  try {
    const form = await request.formData();
    const photo = form.get("photo");
    const eventId = clean(form.get("eventId"), 80);
    const caption = clean(form.get("caption"), 180);
    const event = storyEventOptions.find((option) => option.id === eventId);

    if (!event) {
      return Response.json(
        { success: false, message: "Hikâye için geçerli bir etkinlik seçmelisiniz." },
        { status: 400 },
      );
    }
    if (!(photo instanceof File) || photo.size === 0) {
      return Response.json(
        { success: false, message: "Hikâye için bir görsel seçmelisiniz." },
        { status: 400 },
      );
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type) || photo.size > 5 * 1024 * 1024) {
      return Response.json(
        { success: false, message: "Görsel JPG, PNG veya WebP ve en fazla 5 MB olmalıdır." },
        { status: 400 },
      );
    }

    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    await eventInsertStatement(db, event).run();

    const extension = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
    const storyId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    uploadedKey = `stories/${storyId}.${extension}`;
    bucket = await getBucket();
    await bucket.put(uploadedKey, await photo.arrayBuffer(), {
      httpMetadata: { contentType: photo.type },
      customMetadata: { expiresAt, eventId: event.id },
    });

    await db.prepare(
      `INSERT INTO medya_icerikleri
       (id, etkinlik_id, yukleyen_id, tur, r2_yolu, aciklama, expires_at)
       VALUES (?, ?, ?, 'HIKAYE', ?, ?, ?)`,
    ).bind(
      storyId,
      event.id,
      userDatabaseId(user),
      uploadedKey,
      caption || "Kampüsten yeni bir gönüllülük anı.",
      expiresAt,
    ).run();

    return Response.json(
      { success: true, data: { id: storyId, expiresAt }, message: "Hikâyen 24 saat boyunca yayında olacak." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Kampüs hikâyesi yüklenemedi.", error);
    if (uploadedKey && bucket) {
      try {
        await bucket.delete(uploadedKey);
      } catch {
        // Yükleme başarısız olduğunda depolama temizliği en iyi çabayla yapılır.
      }
    }
    return Response.json(
      { success: false, message: "Hikâye yüklenemedi. Lütfen tekrar deneyin." },
      { status: 500 },
    );
  }
}
