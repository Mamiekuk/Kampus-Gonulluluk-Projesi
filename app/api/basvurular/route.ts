import { getChatGPTUser } from "@/app/chatgpt-auth";
import { ensureAuthenticatedUser, getDatabase, studentDatabaseId } from "@/lib/organization-db";

// Existing records remain readable for the social transcript. New applications
// are handled by the university's separate Community Management System.
export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ success: false, message: "Kayıtlarını görmek için giriş yapmalısın." }, { status: 401 });
  try {
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const rows = await db.prepare(`SELECT gb.id, e.faaliyet_adi AS eventName, e.baslama_tarihi AS eventDate,
      gb.durum AS status, gb.basvuru_tarihi AS appliedAt,
      COALESCE(kk.gonulluluk_dakikasi, 0) AS approvedMinutes
      FROM gonullu_basvurulari gb
      JOIN etkinlikler e ON e.id=gb.etkinlik_id
      LEFT JOIN katilim_kayitlari kk ON kk.ogrenci_id=gb.ogrenci_id AND kk.etkinlik_id=gb.etkinlik_id
      WHERE gb.ogrenci_id=? ORDER BY gb.basvuru_tarihi DESC LIMIT 50`)
      .bind(studentDatabaseId(user)).all();
    return Response.json({ success: true, data: rows.results }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ success: false, message: "Kayıtlar yüklenemedi." }, { status: 500 });
  }
}

export async function POST() {
  return Response.json({
    success: false,
    message: "Öğrenci başvuruları Topluluk Yönetim Sistemi üzerinden yürütülür.",
  }, { status: 410 });
}
