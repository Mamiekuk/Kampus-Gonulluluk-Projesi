import { getChatGPTUser } from "@/app/chatgpt-auth";
import { getDatabase, userDatabaseId } from "@/lib/organization-db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ success: false, message: "Giriş yapmalısınız." }, { status: 401 });
  try {
    const db = await getDatabase();
    const rows = await db.prepare(
      `SELECT id, baslik, aciklama, baglanti, okundu, created_at
       FROM bildirimler WHERE kullanici_id = ?
       ORDER BY created_at DESC, id DESC LIMIT 50`,
    ).bind(userDatabaseId(user)).all<{
      id: string; baslik: string; aciklama: string; baglanti: string | null;
      okundu: number; created_at: string;
    }>();
    return Response.json({ success: true, data: rows.results.map((row) => ({
      id: row.id, title: row.baslik, description: row.aciklama,
      href: row.baglanti?.startsWith("/") && !row.baglanti.startsWith("//")
        ? row.baglanti : "/profil",
      read: Boolean(row.okundu), createdAt: row.created_at,
    })) }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ success: false, message: "Bildirimler alınamadı." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ success: false, message: "Giriş yapmalısınız." }, { status: 401 });
  try {
    const body = await request.json() as { id?: unknown };
    if (typeof body.id !== "string" || !body.id || body.id.length > 100) {
      return Response.json({ success: false, message: "Geçersiz bildirim." }, { status: 400 });
    }
    const db = await getDatabase();
    const result = await db.prepare(
      "UPDATE bildirimler SET okundu = 1 WHERE id = ? AND kullanici_id = ?",
    ).bind(body.id, userDatabaseId(user)).run();
    if (!result.meta.changes) return Response.json({ success: false, message: "Bildirim bulunamadı." }, { status: 404 });
    return Response.json({ success: true });
  } catch {
    return Response.json({ success: false, message: "Bildirim güncellenemedi." }, { status: 500 });
  }
}
