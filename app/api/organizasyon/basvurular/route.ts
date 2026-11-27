import { getChatGPTUser } from "@/app/chatgpt-auth";
import type { ChatGPTUser } from "@/app/chatgpt-auth";
import { calculatePoints, type Difficulty } from "@/lib/points";
import {
  ensureOrganizerUser,
  eventInsertStatement,
  getDatabase,
  organizerDatabaseId,
  userDatabaseId,
  type DatabaseBinding,
} from "@/lib/organization-db";

const demoApplicants = [
  {
    id: "demo-application-deniz",
    userId: "demo-user-deniz",
    studentId: "demo-student-deniz",
    email: "deniz.kaya@ogr.edu.tr",
    name: "Deniz Kaya",
    department: "Endüstri Mühendisliği",
    motivation: "Takım koordinasyonu deneyimimi sosyal etki odaklı bir çözüm geliştirmek için kullanmak istiyorum.",
    status: "DEGERLENDIRMEDE",
    date: "2026-07-30T10:00:00.000Z",
    interests: ["Yapay Zekâ", "Girişimcilik"],
  },
  {
    id: "demo-application-zeynep",
    userId: "demo-user-zeynep",
    studentId: "demo-student-zeynep",
    email: "zeynep.arslan@ogr.edu.tr",
    name: "Zeynep Arslan",
    department: "İletişim Tasarımı",
    motivation: "Proje sunumu, kullanıcı araştırması ve görsel hikâyeleştirme alanlarında ekibe katkı sunabilirim.",
    status: "YEDEK",
    date: "2026-07-29T10:00:00.000Z",
    interests: ["Sanat", "Sosyal Sorumluluk"],
  },
  {
    id: "demo-application-mert",
    userId: "demo-user-mert",
    studentId: "demo-student-mert",
    email: "mert.ozdemir@ogr.edu.tr",
    name: "Mert Özdemir",
    department: "Bilgisayar Mühendisliği",
    motivation: "Makine öğrenmesi ve veri görselleştirme bilgimle hızlı bir prototip oluşturmak istiyorum.",
    status: "ONAYLANDI",
    date: "2026-07-28T10:00:00.000Z",
    interests: ["Teknoloji", "Bilim"],
  },
] as const;

async function ensureDemoData(db: DatabaseBinding, user: ChatGPTUser) {
  if (!user.isTest) throw new Error("Örnek veriler yalnızca test hesapları içindir.");
  const scope = `test-${user.testRole?.toLowerCase()}`;
  const eventId = `test-event:${scope}`;
  const fixtures = [
    { id: eventId, slug: "yapay-zeka-ile-iyilik-hackathonu", name: "Yapay Zekâ ile İyilik Hackathonu", startsAt: "2026-08-12T10:00:00.000Z", capacity: 12 },
    { id: `${eventId}:kiyi`, slug: "kiyi-temizligi-dayanisma-gunu", name: "Kıyı Temizliği Dayanışma Günü", startsAt: "2026-09-18T09:00:00.000Z", capacity: 16 },
    { id: `${eventId}:kodlama`, slug: "cocuklar-icin-kodlama-atolyesi", name: "Çocuklar İçin Kodlama Atölyesi", startsAt: "2026-10-06T13:00:00.000Z", capacity: 10 },
  ];
  const statements = [];
  const interests: Record<string, readonly string[]> = {};
  for (const [eventIndex, event] of fixtures.entries()) {
    statements.push(eventInsertStatement(db, {
      ...event,
      slug: `${scope}-${event.slug}`,
      name: `TEST · ${event.name}`,
    }));
    for (const applicant of demoApplicants) {
      const applicationId = `${applicant.id}-${scope}${eventIndex ? `-${eventIndex}` : ""}`;
      const userId = `${applicant.userId}-${scope}`;
      const studentId = `${applicant.studentId}-${scope}`;
      const email = `${scope}.${applicant.email}`;
      const status = eventIndex === 1
        ? (applicant.id === "demo-application-deniz" ? "ONAYLANDI" : applicant.id === "demo-application-zeynep" ? "DEGERLENDIRMEDE" : "YEDEK")
        : eventIndex === 2
          ? (applicant.id === "demo-application-zeynep" ? "ONAYLANDI" : "DEGERLENDIRMEDE")
          : applicant.status;
      interests[applicationId] = applicant.interests;
      statements.push(
        db.prepare(
          `INSERT INTO kullanicilar (id, email, ad_soyad, rol)
           VALUES (?, ?, ?, 'OGRENCI') ON CONFLICT(id) DO NOTHING`,
        ).bind(userId, email, applicant.name),
        db.prepare(
          `INSERT INTO ogrenci_profilleri (id, kullanici_id, ogrenci_no, bolum)
           VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`,
        ).bind(studentId, userId, `DEMO-${studentId.slice(-4).toUpperCase()}`, applicant.department),
        db.prepare(
          `INSERT INTO gonullu_basvurulari (
            id, ogrenci_id, etkinlik_id, motivasyon_notu, durum, basvuru_tarihi
          ) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`,
        ).bind(applicationId, studentId, event.id, applicant.motivation, status, applicant.date),
      );
    }
    statements.push(
      db.prepare(
        `UPDATE etkinlikler SET organizator_id = COALESCE(organizator_id, ?) WHERE id = ?`,
      ).bind(organizerDatabaseId(user), event.id),
    );
    statements.push(db.prepare(
      `UPDATE etkinlikler SET gonullu_kontenjani = ? WHERE id = ?`,
    ).bind(event.capacity, event.id));
  }
  await db.batch(statements);
  return { eventId, interests };
}

export async function GET(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json({ success: false, message: "Organizatör paneli için giriş yapmalısınız." }, { status: 401 });
  }
  try {
    const db = await getDatabase();
    await ensureOrganizerUser(db, user);
    const fixture = user.isTest
      ? await ensureDemoData(db, user)
      : { eventId: "", interests: {} as Record<string, readonly string[]> };
    const eventRows = await db.prepare(
      `SELECT e.id, e.faaliyet_adi AS name, e.baslama_tarihi AS starts_at,
         e.duzenleyen_birim AS location, e.gonullu_kontenjani AS capacity
       FROM etkinlikler e
       JOIN organizator_profilleri oz ON oz.id = e.organizator_id
       WHERE oz.kullanici_id = ?
         AND (? = 0 OR e.id LIKE ?)
         AND (? = 1 OR e.id NOT LIKE 'public-event:%')
       ORDER BY e.baslama_tarihi DESC, e.faaliyet_adi`,
    ).bind(userDatabaseId(user), user.isTest ? 1 : 0, `test-event:test-${user.testRole?.toLowerCase()}%`, user.isTest ? 1 : 0).all<{
      id: string; name: string; starts_at: string; location: string; capacity: number | null;
    }>();
    const events = eventRows.results.map((row) => ({
      id: row.id, name: row.name, startsAt: row.starts_at,
      location: row.location, capacity: Math.max(0, Number(row.capacity) || 0),
    }));
    const requestedId = new URL(request.url).searchParams.get("eventId");
    const selectedEvent = events.find((event) => event.id === (requestedId || fixture.eventId))
      ?? (!requestedId ? events[0] : undefined);
    if (!selectedEvent) {
      if (!requestedId && events.length === 0) {
        return Response.json({ success: true, data: { event: null, events: [], applications: [] } });
      }
      return Response.json({ success: false, message: "Etkinlik bulunamadı." }, { status: 404 });
    }
    const rows = await db.prepare(
      `SELECT
        gb.id, gb.durum AS status, gb.motivasyon_notu AS motivation,
        gb.basvuru_tarihi AS application_date, op.id AS student_id,
        op.bolum AS department, u.ad_soyad AS name, u.email,
        COALESCE(kk.gonulluluk_dakikasi, 0) AS approved_minutes
      FROM gonullu_basvurulari gb
      JOIN ogrenci_profilleri op ON op.id = gb.ogrenci_id
      JOIN kullanicilar u ON u.id = op.kullanici_id
      LEFT JOIN katilim_kayitlari kk
        ON kk.ogrenci_id = gb.ogrenci_id AND kk.etkinlik_id = gb.etkinlik_id
      WHERE gb.etkinlik_id = ?
        AND EXISTS (
          SELECT 1 FROM etkinlikler e
          JOIN organizator_profilleri oz ON oz.id = e.organizator_id
          WHERE e.id = gb.etkinlik_id AND oz.kullanici_id = ?
        )
      ORDER BY gb.basvuru_tarihi DESC`,
    ).bind(selectedEvent.id, userDatabaseId(user)).all<Record<string, unknown>>();

    const applications = rows.results.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      department: String(row.department),
      motivation: String(row.motivation),
      status: String(row.status),
      applicationDate: String(row.application_date),
      approvedMinutes: Number(row.approved_minutes),
      interests: fixture.interests[String(row.id)] ?? ["Gönüllülük", "Kampüs"],
    }));
    return Response.json({
      success: true,
      data: {
        event: selectedEvent,
        events,
        applications,
      },
    });
  } catch {
    return Response.json({ success: false, message: "Başvurular yüklenemedi." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json({ success: false, message: "Bu işlem için giriş yapmalısınız." }, { status: 401 });
  }
  try {
    const body = await request.json() as Record<string, unknown>;
    const applicationId = typeof body.applicationId === "string" ? body.applicationId : "";
    const action = body.action;
    const db = await getDatabase();
    await ensureOrganizerUser(db, user);
    const application = await db.prepare(
      `SELECT gb.id, gb.durum, gb.ogrenci_id, gb.etkinlik_id,
        op.kullanici_id, oz.id AS organizer_id, e.zorluk,
        e.baslama_tarihi, COALESCE(kk.gonulluluk_dakikasi, 0) AS approved_minutes
       FROM gonullu_basvurulari gb
       JOIN ogrenci_profilleri op ON op.id = gb.ogrenci_id
       JOIN etkinlikler e ON e.id = gb.etkinlik_id
       JOIN organizator_profilleri oz ON oz.id = e.organizator_id
       LEFT JOIN katilim_kayitlari kk
         ON kk.ogrenci_id = gb.ogrenci_id AND kk.etkinlik_id = gb.etkinlik_id
       WHERE gb.id = ? AND oz.kullanici_id = ? LIMIT 1`,
    ).bind(applicationId, userDatabaseId(user)).first<{
      id: string; durum: string; ogrenci_id: string; etkinlik_id: string;
      kullanici_id: string; organizer_id: string; zorluk: Difficulty;
      baslama_tarihi: string; approved_minutes: number;
    }>();
    if (!application) {
      return Response.json({ success: false, message: "Başvuru bulunamadı." }, { status: 404 });
    }
    if (user.isTest && !application.etkinlik_id.startsWith("test-event:test-")) {
      return Response.json({ success: false, message: "Test hesabı gerçek etkinlikleri değiştiremez." }, { status: 403 });
    }

    if (action === "status") {
      const status = typeof body.status === "string" ? body.status : "";
      if (!["DEGERLENDIRMEDE", "ONAYLANDI", "YEDEK", "REDDEDILDI"].includes(status)) {
        return Response.json({ success: false, message: "Geçersiz başvuru durumu." }, { status: 400 });
      }
      if (status !== "ONAYLANDI" && application.approved_minutes > 0) {
        return Response.json({ success: false, message: "Yoklaması doğrulanmış başvurunun durumu değiştirilemez." }, { status: 409 });
      }
      const label = status === "DEGERLENDIRMEDE" ? "Beklemede" : status === "ONAYLANDI" ? "Onaylandı" : status === "YEDEK" ? "Yedek" : "Reddedildi";
      const updated = await db.prepare(
        `UPDATE gonullu_basvurulari
         SET durum = ?, degerlendirilme_tarihi = CURRENT_TIMESTAMP,
           degerlendiren_organizator_id = ?
         WHERE id = ? AND (
           ? <> 'ONAYLANDI' OR durum = 'ONAYLANDI' OR
           (SELECT COUNT(*) FROM gonullu_basvurulari
            WHERE etkinlik_id = ? AND durum = 'ONAYLANDI') <
           (SELECT COALESCE(gonullu_kontenjani, 0) FROM etkinlikler WHERE id = ?)
         )`,
      ).bind(status, application.organizer_id, applicationId, status, application.etkinlik_id, application.etkinlik_id).run();
      if (updated.meta.changes === 0) {
        return Response.json({ success: false, message: "Etkinliğin gönüllü kontenjanı dolu." }, { status: 409 });
      }
      await db.prepare(
        `INSERT INTO bildirimler (id, kullanici_id, baslik, aciklama, baglanti)
         VALUES (?, ?, 'Başvuru durumun güncellendi', ?, '/profil')`,
      ).bind(crypto.randomUUID(), application.kullanici_id, `Başvurun ${label.toLocaleLowerCase("tr-TR")} olarak güncellendi.`).run();
      return Response.json({ success: true, message: `Başvuru ${label.toLocaleLowerCase("tr-TR")} olarak güncellendi.` });
    }

    if (action === "attendance") {
      const minutes = Math.round(Number(body.minutes));
      if (application.durum !== "ONAYLANDI") {
        return Response.json({ success: false, message: "Saat onayı için başvuru önce onaylanmalıdır." }, { status: 409 });
      }
      if (!user.isTest && new Date(application.baslama_tarihi).getTime() > Date.now()) {
        return Response.json({ success: false, message: "Etkinlik başlamadan yoklama onaylanamaz." }, { status: 409 });
      }
      if (!Number.isFinite(minutes) || minutes < 30 || minutes > 960) {
        return Response.json({ success: false, message: "Gönüllülük süresi 30 dakika ile 16 saat arasında olmalıdır." }, { status: 400 });
      }
      if (application.approved_minutes === minutes) {
        return Response.json({ success: true, message: "Gönüllülük saati zaten doğrulanmış." });
      }
      const points = calculatePoints(minutes, application.zorluk);
      await db.batch([
        db.prepare(`INSERT INTO puan_hareketleri (id,kullanici_id,tur,puan,aciklama,referans_turu,referans_id)
          VALUES (?,?,'KAZANIM',?,?,'KATILIM',?) ON CONFLICT(id) DO UPDATE SET puan=excluded.puan,aciklama=excluded.aciklama`)
          .bind(`earned:${application.ogrenci_id}:${application.etkinlik_id}`,application.kullanici_id,points,`${minutes} dakika · ${application.zorluk} · ${points} puan`,application.etkinlik_id),
        db.prepare(
          `INSERT INTO katilim_kayitlari (
            id, ogrenci_id, etkinlik_id, gonulluluk_dakikasi, dogrulayan_id
          ) VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(ogrenci_id, etkinlik_id) DO UPDATE SET
            gonulluluk_dakikasi = excluded.gonulluluk_dakikasi,
            dogrulayan_id = excluded.dogrulayan_id,
            dogrulama_tarihi = CURRENT_TIMESTAMP`,
        ).bind(`attendance:${applicationId}`, application.ogrenci_id, application.etkinlik_id, minutes, userDatabaseId(user)),
        db.prepare(
          `INSERT INTO rozetler (id, ad, aciklama, ikon)
           VALUES ('rozet-ilk-adim', 'İlk Adım', 'İlk doğrulanmış gönüllülük etkinliğini tamamladı.', 'sparkles')
           ON CONFLICT(id) DO NOTHING`,
        ),
        db.prepare(
          `INSERT INTO kullanici_rozetleri (kullanici_id, rozet_id)
           VALUES (?, 'rozet-ilk-adim') ON CONFLICT(kullanici_id, rozet_id) DO NOTHING`,
        ).bind(application.kullanici_id),
        db.prepare(
          `INSERT INTO bildirimler (id, kullanici_id, baslik, aciklama, baglanti)
           VALUES (?, ?, 'Gönüllülük saatin onaylandı', ?, '/profil')`,
        ).bind(crypto.randomUUID(), application.kullanici_id, `${(minutes / 60).toLocaleString("tr-TR")} saat gönüllülük kaydın doğrulandı.`),
      ]);
      return Response.json({ success: true, message: `${(minutes / 60).toLocaleString("tr-TR")} gönüllülük saati onaylandı.` });
    }

    return Response.json({ success: false, message: "Geçersiz işlem." }, { status: 400 });
  } catch {
    return Response.json({ success: false, message: "İşlem tamamlanamadı." }, { status: 500 });
  }
}
