import { getChatGPTUser } from "@/app/chatgpt-auth";
import { ensureAuthenticatedUser, getDatabase, userDatabaseId } from "@/lib/organization-db";

const testStudentIds = ["chatgpt:kampus-test-student-v2", "chatgpt:kampus-test-student"];

function fail(message: string, status: number) {
  return Response.json({ success: false, message }, { status });
}

async function authorize() {
  const user = await getChatGPTUser();
  if (!user?.isTest || user.testRole !== "SUPER_ADMIN") return null;
  return user;
}

function validReason(value: unknown) {
  return typeof value === "string" && value.trim().length >= 10 && value.trim().length <= 500;
}

export async function GET() {
  const user = await authorize();
  if (!user) return fail("Yalnızca süper admin erişebilir.", 403);
  try {
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const [students, photos, corrections, moderations] = await Promise.all([
      db.prepare(`SELECT u.id, u.ad_soyad AS name, u.email,
        COALESCE((SELECT SUM(p.puan) FROM puan_hareketleri p WHERE p.kullanici_id=u.id),0) AS balance
        FROM kullanicilar u WHERE u.rol='OGRENCI' AND u.id IN ('chatgpt:kampus-test-student-v2','chatgpt:kampus-test-student')
        ORDER BY u.email`).all(),
      db.prepare(`SELECT m.id, m.aciklama AS caption, m.created_at AS createdAt,
        e.faaliyet_adi AS eventName, u.ad_soyad AS author
        FROM medya_icerikleri m
        JOIN etkinlikler e ON e.id=m.etkinlik_id
        JOIN kullanicilar u ON u.id=m.yukleyen_id
        WHERE m.tur='ALBUM_FOTOGRAFI' AND m.id LIKE 'test-photo:%'
          AND m.r2_yolu LIKE 'test-albums/%'
          AND u.id IN ('chatgpt:kampus-test-student-v2','chatgpt:kampus-test-student')
        ORDER BY m.created_at DESC LIMIT 100`).all(),
      db.prepare(`SELECT p.id, p.kullanici_id AS studentId, p.puan AS points,
        p.aciklama AS reason, p.created_at AS createdAt
        FROM puan_hareketleri p WHERE p.referans_turu='SUPER_ADMIN_DUZELTME'
          AND p.kullanici_id IN ('chatgpt:kampus-test-student-v2','chatgpt:kampus-test-student')
        ORDER BY p.created_at DESC LIMIT 30`).all(),
      db.prepare(`SELECT id, aciklama AS reason, created_at AS createdAt FROM bildirimler
        WHERE kullanici_id=? AND id LIKE 'test-moderation:%'
        ORDER BY created_at DESC LIMIT 30`).bind(userDatabaseId(user)).all(),
    ]);
    return Response.json({ success: true, students: students.results, photos: photos.results, corrections: corrections.results, moderations: moderations.results }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return fail("Yönetim kayıtları yüklenemedi.", 503);
  }
}

export async function POST(request: Request) {
  const user = await authorize();
  if (!user) return fail("Yalnızca süper admin erişebilir.", 403);
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail("Geçersiz istek kaynağı.", 403);
  try {
    const body = await request.json() as Record<string, unknown>;
    const studentId = body.studentId;
    const points = body.points;
    if (typeof studentId !== "string" || !testStudentIds.includes(studentId) ||
      !Number.isInteger(points) || Number(points) === 0 || Math.abs(Number(points)) > 5000 || !validReason(body.reason)) {
      return fail("Test öğrencisi, -5000 ile 5000 arasında sıfır olmayan tam puan ve en az 10 karakter gerekçe girin.", 400);
    }
    const db = await getDatabase();
    const target = await db.prepare("SELECT id FROM kullanicilar WHERE id=? AND rol='OGRENCI' LIMIT 1")
      .bind(studentId).first<{ id: string }>();
    if (!target) return fail("Test öğrencisi bulunamadı.", 404);
    const id = `test-correction:${crypto.randomUUID()}`;
    const result = await db.prepare(`INSERT INTO puan_hareketleri
      (id,kullanici_id,tur,puan,aciklama,referans_turu,referans_id)
      SELECT ?,?,'IADE',?,?,'SUPER_ADMIN_DUZELTME',?
      WHERE ? > 0 OR (SELECT COALESCE(SUM(puan),0) FROM puan_hareketleri WHERE kullanici_id=?) + ? >= 0`)
      .bind(id, studentId, points, String(body.reason).trim(), userDatabaseId(user), points, studentId, points).run();
    if (!result.meta?.changes) return fail("Puan bakiyesi sıfırın altına düşürülemez.", 409);
    return Response.json({ success: true, message: "Gerekçeli puan düzeltmesi kaydedildi." });
  } catch {
    return fail("Puan düzeltmesi kaydedilemedi.", 503);
  }
}

export async function DELETE(request: Request) {
  const user = await authorize();
  if (!user) return fail("Yalnızca süper admin erişebilir.", 403);
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail("Geçersiz istek kaynağı.", 403);
  try {
    const body = await request.json() as Record<string, unknown>;
    if (typeof body.photoId !== "string" || !body.photoId.startsWith("test-photo:") || !validReason(body.reason)) {
      return fail("Test fotoğrafı ve en az 10 karakter gerekçe girin.", 400);
    }
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const photo = await db.prepare(`SELECT m.id, m.r2_yolu AS key, m.yukleyen_id AS ownerId
      FROM medya_icerikleri m JOIN kullanicilar u ON u.id=m.yukleyen_id
      WHERE m.id=? AND m.tur='ALBUM_FOTOGRAFI' AND m.r2_yolu LIKE 'test-albums/%'
        AND u.id IN ('chatgpt:kampus-test-student-v2','chatgpt:kampus-test-student') AND u.rol='OGRENCI' LIMIT 1`)
      .bind(body.photoId).first<{ id: string; key: string; ownerId: string }>();
    if (!photo) return fail("İşaretli test fotoğrafı bulunamadı.", 404);
    const auditId = `test-moderation:${crypto.randomUUID()}`;
    await db.batch([
      db.prepare("DELETE FROM medya_icerikleri WHERE id=? AND yukleyen_id=? AND r2_yolu=?")
        .bind(photo.id, photo.ownerId, photo.key),
      db.prepare(`INSERT INTO bildirimler (id,kullanici_id,baslik,aciklama,baglanti)
        VALUES (?,?,?,?,?)`).bind(auditId, userDatabaseId(user), "Test albümü moderasyonu",
        `${photo.id} · ${String(body.reason).trim()}`, "/test-yonetim"),
    ]);
    try {
      const { env } = await import("cloudflare:workers");
      await env.BUCKET?.delete(photo.key);
    } catch {
      // Veritabanındaki görünürlük kaldırıldı; depolama temizliği daha sonra tekrarlanabilir.
    }
    return Response.json({ success: true, message: "Test fotoğrafı kaldırıldı; gerekçe kaydedildi." });
  } catch {
    return fail("Fotoğraf kaldırılamadı.", 503);
  }
}
