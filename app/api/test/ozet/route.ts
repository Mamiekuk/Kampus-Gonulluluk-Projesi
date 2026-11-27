import { getChatGPTUser } from "@/app/chatgpt-auth";
import { getDatabase } from "@/lib/organization-db";

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ success: false, message: "Giriş gerekli." }, { status: 401 });
  if (!user.isTest || user.testRole !== "SUPER_ADMIN") {
    return Response.json({ success: false, message: "Yalnızca test süper admin görüntüleyebilir." }, { status: 403 });
  }
  try {
    const db = await getDatabase();
    const [accounts, events, ratings] = await Promise.all([
      db.prepare("SELECT email, rol FROM kullanicilar WHERE id LIKE 'chatgpt:kampus-test-%' AND rol IN ('SUPER_ADMIN','OGRENCI') ORDER BY rol, email").all(),
      db.prepare(`SELECT e.id, e.faaliyet_adi AS name,
        (SELECT COUNT(*) FROM gonullu_basvurulari gb WHERE gb.etkinlik_id=e.id) AS applications,
        (SELECT COUNT(*) FROM katilim_kayitlari kk WHERE kk.etkinlik_id=e.id) AS attendance
        FROM etkinlikler e WHERE e.id LIKE 'test-event:%' ORDER BY e.id`).all(),
      db.prepare(`SELECT COUNT(*) AS total FROM etkinlik_degerlendirmeleri d
        JOIN etkinlikler e ON e.id=d.etkinlik_id WHERE e.id LIKE 'test-event:%'`).first<{ total: number }>(),
    ]);
    return Response.json({ success: true, accounts: accounts.results, events: events.results, ratings: ratings?.total ?? 0 }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ success: false, message: "Test özeti yüklenemedi." }, { status: 500 });
  }
}
