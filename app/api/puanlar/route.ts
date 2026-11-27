import { getChatGPTUser } from "@/app/chatgpt-auth";
import { ensureAuthenticatedUser, getDatabase, userDatabaseId } from "@/lib/organization-db";
import { calculatePoints, testProjects } from "@/lib/points";
import { rewards } from "@/lib/platform-data";

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ message: "Giriş yapmalısınız." }, { status: 401 });
  try {
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const id = userDatabaseId(user);
    const totals = await db.prepare("SELECT COALESCE(SUM(puan),0) AS balance FROM puan_hareketleri WHERE kullanici_id = ?").bind(id).first<{ balance: number }>();
    const history = await db.prepare("SELECT id, puan, aciklama, referans_id FROM puan_hareketleri WHERE kullanici_id = ? ORDER BY created_at DESC LIMIT 50").bind(id).all();
    const claims = await db.prepare("SELECT odul_id, kupon_kodu FROM odul_talepleri WHERE kullanici_id = ? AND durum != 'IPTAL'").bind(id).all();
    return Response.json({ balance: totals?.balance ?? 0, history: history.results, claims: claims.results, isTest: !!user.isTest, name: user.displayName }, { headers: { "Cache-Control": "private, no-store" } });
  } catch { return Response.json({ message: "Puanlar yüklenemedi. Tekrar deneyin." }, { status: 503 }); }
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ message: "Giriş yapmalısınız." }, { status: 401 });
  if (request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ message: "Geçersiz istek kaynağı." }, { status: 403 });
  try {
    const body = await request.json();
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const id = userDatabaseId(user);
    if (body.action === "test-complete") {
      if (!user.isTest) return Response.json({ message: "Yalnızca test hesabında kullanılabilir." }, { status: 403 });
      const project = testProjects.find(p => p.id === body.projectId);
      if (!project) return Response.json({ message: "Test projesi bulunamadı." }, { status: 400 });
      const points = calculatePoints(project.minutes, project.difficulty);
      await db.prepare("INSERT INTO puan_hareketleri (id,kullanici_id,tur,puan,aciklama,referans_turu,referans_id) VALUES (?,?,'KAZANIM',?,?,'TEST',?) ON CONFLICT(id) DO NOTHING")
        .bind(`test:${id}:${project.id}`, id, points, project.name, project.id).run();
      return Response.json({ message: "Test projesi tamamlandı. Puanlar hesabınıza işlendi." });
    }
    if (body.action !== "claim") return Response.json({ message: "Geçersiz işlem." }, { status: 400 });
    if (!user.isTest) return Response.json({ message: "Ödül kuponları yalnızca test ortamında denenebilir. Gerçek sponsor kullanımı henüz açık değil." }, { status: 403 });
    const reward = rewards.find(r => r.id === body.rewardId);
    if (!reward) return Response.json({ message: "Ödül bulunamadı." }, { status: 404 });
    const claimId = `test:${id}:${reward.id}`;
    const code = `TEST-${crypto.randomUUID()}`;
    const stockId = `test:${reward.id}`;
    await db.batch([
      db.prepare("INSERT INTO oduller (id,ad,sponsor,puan_bedeli,stok,aktif) VALUES (?,?,?,?,?,1) ON CONFLICT(id) DO UPDATE SET ad=excluded.ad,sponsor=excluded.sponsor,puan_bedeli=excluded.puan_bedeli")
        .bind(stockId,reward.ad,reward.sponsor,reward.puan,reward.stok),
      // A single atomic INSERT checks the current balance and stock; retries cannot double-charge.
      db.prepare(`INSERT INTO puan_hareketleri (id,kullanici_id,tur,puan,aciklama,referans_turu,referans_id)
        SELECT ?,?,'HARCAMA',?,?, 'ODUL',? WHERE
        (SELECT COALESCE(SUM(puan),0) FROM puan_hareketleri WHERE kullanici_id=?) >= ?
        AND (SELECT COUNT(*) FROM odul_talepleri WHERE odul_id=? AND durum != 'IPTAL') < (SELECT stok FROM oduller WHERE id=?)
        ON CONFLICT(id) DO NOTHING`).bind(`debit:${claimId}`,id,-reward.puan,reward.ad,reward.id,id,reward.puan,stockId,stockId),
      db.prepare(`INSERT INTO odul_talepleri (id,kullanici_id,odul_id,kupon_kodu,durum)
        SELECT ?,?,?,?,'AKTIF' WHERE EXISTS (SELECT 1 FROM puan_hareketleri WHERE id=?) ON CONFLICT(id) DO NOTHING`)
        .bind(claimId,id,stockId,code,`debit:${claimId}`),
    ]);
    const claim = await db.prepare("SELECT kupon_kodu FROM odul_talepleri WHERE id=?").bind(claimId).first();
    if (!claim) return Response.json({ message: "Puan yetersiz veya ödül tükenmiş." }, { status: 409 });
    return Response.json({ message: "Test kuponu oluşturuldu. Gerçek rezervasyon veya kullanım hakkı vermez.", claim });
  } catch { return Response.json({ message: "İşlem tamamlanamadı. Tekrar deneyin." }, { status: 503 }); }
}
