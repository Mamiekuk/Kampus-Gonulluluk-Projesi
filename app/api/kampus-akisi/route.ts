import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  ensureAuthenticatedUser,
  getDatabase,
  userDatabaseId,
} from "@/lib/organization-db";

type BucketBinding = import("@cloudflare/workers-types").R2Bucket;

async function getBucket(): Promise<BucketBinding> {
  const { env } = await import("cloudflare:workers");
  if (!env.BUCKET) throw new Error("Medya depolama bağlantısı kullanılamıyor.");
  return env.BUCKET;
}

function clean(value: FormDataEntryValue | null, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function GET(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json({ success: false, message: "Kampüs Akışı için giriş yapmalısınız." }, { status: 401 });
  }
  try {
    const url = new URL(request.url);
    const photoId = url.searchParams.get("photo");
    const db = await getDatabase();
    if (photoId) {
      const post = await db.prepare(
        "SELECT foto_yolu FROM kampus_gonderileri WHERE id = ? LIMIT 1",
      ).bind(photoId).first<{ foto_yolu: string | null }>();
      if (!post?.foto_yolu) return new Response("Fotoğraf bulunamadı.", { status: 404 });
      const object = await (await getBucket()).get(post.foto_yolu);
      if (!object) return new Response("Fotoğraf bulunamadı.", { status: 404 });
      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set("etag", object.httpEtag);
      headers.set("cache-control", "private, max-age=3600");
      return new Response(object.body, { headers });
    }
    await ensureAuthenticatedUser(db, user);
    const rows = await db.prepare(
      `SELECT kg.id, kg.etkinlik_adi, kg.deneyim, kg.foto_yolu, kg.anonim,
        kg.beceriler_json, kg.created_at, u.ad_soyad
       FROM kampus_gonderileri kg
       JOIN kullanicilar u ON u.id = kg.yukleyen_id
       ORDER BY kg.created_at DESC LIMIT 24`,
    ).all<Record<string, unknown>>();
    return Response.json({
      success: true,
      data: {
        posts: rows.results.map((row) => ({
          id: String(row.id),
          eventName: String(row.etkinlik_adi),
          experience: String(row.deneyim),
          author: Number(row.anonim) ? "Anonim gönüllü" : String(row.ad_soyad),
          photoUrl: row.foto_yolu ? `/api/kampus-akisi?photo=${encodeURIComponent(String(row.id))}` : null,
          skills: row.beceriler_json ? JSON.parse(String(row.beceriler_json)) : [],
          createdAt: String(row.created_at),
        })),
      },
    });
  } catch {
    return Response.json({ success: false, message: "Kampüs Akışı yüklenemedi." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json({ success: false, message: "Deneyim paylaşmak için giriş yapmalısınız." }, { status: 401 });
  }
  let uploadedKey = "";
  try {
    const form = await request.formData();
    const eventName = clean(form.get("eventName"), 180);
    const experience = clean(form.get("experience"), 1800);
    const anonymous = form.get("anonymous") === "true";
    const photo = form.get("photo");
    if (eventName.length < 3 || experience.length < 20) {
      return Response.json({ success: false, message: "Etkinlik adı ve en az 20 karakterlik deneyim yazısı gerekli." }, { status: 400 });
    }
    if (photo instanceof File && photo.size > 0) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) || photo.size > 5 * 1024 * 1024) {
        return Response.json({ success: false, message: "Fotoğraf JPG, PNG veya WebP ve en fazla 5 MB olmalıdır." }, { status: 400 });
      }
      const extension = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
      uploadedKey = `campus-feed/${user.id}/${crypto.randomUUID()}.${extension}`;
      await (await getBucket()).put(uploadedKey, await photo.arrayBuffer(), {
        httpMetadata: { contentType: photo.type },
      });
    }
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const postId = crypto.randomUUID();
    await db.prepare(
      `INSERT INTO kampus_gonderileri (
        id, yukleyen_id, etkinlik_adi, deneyim, foto_yolu, anonim
      ) VALUES (?, ?, ?, ?, ?, ?)`,
    ).bind(
      postId,
      userDatabaseId(user),
      eventName,
      experience,
      uploadedKey || null,
      anonymous ? 1 : 0,
    ).run();
    return Response.json({ success: true, data: { id: postId }, message: "Deneyimin Kampüs Akışı'nda yayınlandı." }, { status: 201 });
  } catch {
    if (uploadedKey) {
      try { await (await getBucket()).delete(uploadedKey); } catch { /* best-effort cleanup */ }
    }
    return Response.json({ success: false, message: "Deneyim paylaşımı kaydedilemedi." }, { status: 500 });
  }
}
