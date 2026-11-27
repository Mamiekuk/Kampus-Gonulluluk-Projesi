import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  ensureAuthenticatedUser,
  getDatabase,
} from "@/lib/organization-db";

type BucketBinding = import("@cloudflare/workers-types").R2Bucket;

async function getBucket(): Promise<BucketBinding> {
  const { env } = await import("cloudflare:workers");
  if (!env.BUCKET) throw new Error("Medya depolama bağlantısı kullanılamıyor.");
  return env.BUCKET;
}

export async function GET(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json({ success: false, message: "Kampüs Akışı için giriş yapmalısınız." }, { status: 401 });
  }
  if (user.isTest) {
    return new URL(request.url).searchParams.has("photo")
      ? new Response("Fotoğraf bulunamadı.", { status: 404 })
      : Response.json({ success: true, data: { posts: [] } });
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
      object.writeHttpMetadata(headers as unknown as import("@cloudflare/workers-types").Headers);
      headers.set("etag", object.httpEtag);
      headers.set("cache-control", "private, max-age=3600");
      return new Response(object.body as unknown as ReadableStream<Uint8Array>, { headers });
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

export async function POST() {
  return Response.json({ success: false, message: "Kampüs Akışı yerine etkinlik fotoğraf albümlerini kullanın." }, { status: 410 });
}
