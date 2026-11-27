import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  ensureAuthenticatedUser,
  eventInsertStatement,
  getDatabase,
  userDatabaseId,
} from "@/lib/organization-db";
import { GET as getSksCalendar } from "@/app/api/sks-takvim/route";
import type { SksEvent } from "@/lib/sks-calendar";
import { hasInappropriateLanguage, INAPPROPRIATE_LANGUAGE_MESSAGE } from "@/lib/text-moderation";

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

async function sksEvents() {
  const response = await getSksCalendar();
  if (!response.ok) throw new Error("SKS takvimi alınamadı.");
  const result = await response.json() as { success: boolean; data?: SksEvent[] };
  if (!result.success || !result.data) throw new Error("SKS takvimi alınamadı.");
  return result.data;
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
  try {
    const url = new URL(request.url);
    const mediaId = url.searchParams.get("media");
    const db = await getDatabase();
    const bucket = await getBucket();
    const nowIso = new Date().toISOString();

    if (mediaId) {
      const media = await db.prepare(
        `SELECT r2_yolu FROM medya_icerikleri
         WHERE id = ? AND tur = 'ALBUM_FOTOGRAFI' LIMIT 1`,
      ).bind(mediaId).first<{ r2_yolu: string }>();
      if (!media?.r2_yolu) {
        return new Response("Fotoğraf bulunamadı.", { status: 404 });
      }
      if (mediaId.startsWith("test-photo:")) {
        const viewer = await getChatGPTUser();
        if (!viewer?.isTest || !media.r2_yolu.startsWith("test-albums/")) return new Response("Fotoğraf bulunamadı.", { status: 404 });
      }
      const object = await bucket.get(media.r2_yolu);
      if (!object) return new Response("Fotoğraf bulunamadı.", { status: 404 });
      const headers = new Headers();
      object.writeHttpMetadata(headers as unknown as import("@cloudflare/workers-types").Headers);
      headers.set("etag", object.httpEtag);
      headers.set("cache-control", "public, max-age=3600");
      return new Response(object.body as unknown as ReadableStream<Uint8Array>, { headers });
    }

    await cleanupExpiredStories(db, bucket, nowIso);
    const viewer = await getChatGPTUser();
    const viewerId = viewer ? userDatabaseId(viewer) : null;
    const rows = await db.prepare(
      `SELECT m.id, m.etkinlik_id, m.yukleyen_id, m.aciklama, m.created_at,
        e.faaliyet_adi, u.ad_soyad
       FROM medya_icerikleri m
       JOIN etkinlikler e ON e.id = m.etkinlik_id
       JOIN kullanicilar u ON u.id = m.yukleyen_id
       WHERE m.tur = 'ALBUM_FOTOGRAFI'
         AND (m.id NOT LIKE 'test-photo:%' OR ? = 1)
       ORDER BY m.created_at DESC, m.id DESC`,
    ).bind(viewer?.isTest ? 1 : 0).all<Record<string, unknown>>();

    const albums = new Map<string, { id: string; name: string; photos: Array<{ id: string; mediaUrl: string; caption: string; author: string; createdAt: string; canDelete: boolean }> }>();
    for (const row of rows.results) {
      const eventId = String(row.etkinlik_id);
      let album = albums.get(eventId);
      if (!album) {
        album = { id: eventId, name: String(row.faaliyet_adi), photos: [] };
        albums.set(eventId, album);
      }
      const name = String(row.ad_soyad).trim().split(/\s+/);
      album.photos.push({
        id: String(row.id),
        mediaUrl: `/api/hikayeler?media=${encodeURIComponent(String(row.id))}`,
        caption: row.aciklama ? String(row.aciklama) : "Kampüsten bir gönüllülük anı.",
        author: name.length > 1 ? `${name[0]} ${name.at(-1)?.[0] ?? ""}.` : name[0] || "Gönüllü",
        createdAt: String(row.created_at),
        canDelete: viewerId !== null && viewerId === String(row.yukleyen_id),
      });
    }

    return Response.json({
      success: true,
      data: {
        albums: [...albums.values()],
      },
    });
  } catch {
    return Response.json(
      { success: false, message: "Etkinlik albümleri yüklenemedi." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ success: false, message: "Fotoğrafı kaldırmak için giriş yapmalısınız." }, { status: 401 });
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return Response.json({ success: false, message: "Geçersiz istek kaynağı." }, { status: 403 });
  }
  const mediaId = new URL(request.url).searchParams.get("media");
  if (!mediaId) return Response.json({ success: false, message: "Fotoğraf seçilmedi." }, { status: 400 });
  try {
    const db = await getDatabase();
    const row = await db.prepare(
      "SELECT r2_yolu FROM medya_icerikleri WHERE id = ? AND tur = 'ALBUM_FOTOGRAFI' AND yukleyen_id = ? LIMIT 1",
    ).bind(mediaId, userDatabaseId(user)).first<{ r2_yolu: string }>();
    if (!row) return Response.json({ success: false, message: "Fotoğraf bulunamadı." }, { status: 404 });
    await (await getBucket()).delete(row.r2_yolu);
    await db.prepare("DELETE FROM medya_icerikleri WHERE id = ? AND yukleyen_id = ? AND tur = 'ALBUM_FOTOGRAFI'")
      .bind(mediaId, userDatabaseId(user)).run();
    return Response.json({ success: true, message: "Fotoğraf albümden kaldırıldı." });
  } catch {
    return Response.json({ success: false, message: "Fotoğraf kaldırılamadı." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json(
      { success: false, message: "Fotoğraf eklemek için giriş yapmalısınız." },
      { status: 401 },
    );
  }
  if (user.isTest && user.testRole !== "OGRENCI") return Response.json({ success: false, message: "Yalnızca test öğrencisi albüme fotoğraf ekleyebilir." }, { status: 403 });

  let uploadedKey = "";
  let bucket: BucketBinding | null = null;
  try {
    const form = await request.formData();
    const photo = form.get("photo");
    const eventId = clean(form.get("eventId"), 80);
    const caption = clean(form.get("caption"), 180);
    if (hasInappropriateLanguage(caption)) {
      return Response.json({ success: false, message: INAPPROPRIATE_LANGUAGE_MESSAGE }, { status: 422 });
    }
    if (!(photo instanceof File) || photo.size === 0) {
      return Response.json(
        { success: false, message: "Albüm için bir fotoğraf seçmelisiniz." },
        { status: 400 },
      );
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type) || photo.size > 5 * 1024 * 1024) {
      return Response.json(
        { success: false, message: "Görsel JPG, PNG veya WebP ve en fazla 5 MB olmalıdır." },
        { status: 400 },
      );
    }
    const event = (await sksEvents()).find((option) => option.id === eventId);
    if (!event) {
      return Response.json(
        { success: false, message: "Geçerli bir SKS etkinliği seçmelisiniz." },
        { status: 400 },
      );
    }

    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    await eventInsertStatement(db, {
      id: event.id, slug: event.id, name: event.title,
      startsAt: `${event.day}T12:00:00.000Z`, detailsUrl: event.detailsUrl,
    }).run();

    const extension = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
    const photoId = user.isTest ? `test-photo:${crypto.randomUUID()}` : crypto.randomUUID();
    uploadedKey = `${user.isTest ? "test-albums" : "albums"}/${photoId}.${extension}`;
    bucket = await getBucket();
    await bucket.put(uploadedKey, await photo.arrayBuffer(), {
      httpMetadata: { contentType: photo.type },
      customMetadata: { eventId: event.id },
    });

    await db.prepare(
      `INSERT INTO medya_icerikleri
       (id, etkinlik_id, yukleyen_id, tur, r2_yolu, aciklama, expires_at)
       VALUES (?, ?, ?, 'ALBUM_FOTOGRAFI', ?, ?, NULL)`,
    ).bind(
      photoId,
      event.id,
      userDatabaseId(user),
      uploadedKey,
      caption || null,
    ).run();

    return Response.json(
      { success: true, data: { id: photoId }, message: user.isTest ? "Fotoğraf yalnızca test hesaplarının görebileceği albüme eklendi." : "Fotoğraf etkinlik albümüne eklendi." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Albüm fotoğrafı yüklenemedi.", error);
    if (uploadedKey && bucket) {
      try {
        await bucket.delete(uploadedKey);
      } catch {
        // Yükleme başarısız olduğunda depolama temizliği en iyi çabayla yapılır.
      }
    }
    return Response.json(
      { success: false, message: "Fotoğraf yüklenemedi. Lütfen tekrar deneyin." },
      { status: 500 },
    );
  }
}
