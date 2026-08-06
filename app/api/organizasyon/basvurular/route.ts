import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  ensureOrganizerUser,
  eventInsertStatement,
  featuredEventId,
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

async function ensureDemoData(db: DatabaseBinding, ownerId: string) {
  const statements = [
    eventInsertStatement(db, {
      id: featuredEventId,
      slug: "yapay-zeka-ile-iyilik-hackathonu",
      name: "Yapay Zekâ ile İyilik Hackathonu",
    }),
  ];
  for (const applicant of demoApplicants) {
    statements.push(
      db.prepare(
        `INSERT INTO kullanicilar (id, email, ad_soyad, rol)
         VALUES (?, ?, ?, 'OGRENCI') ON CONFLICT(id) DO NOTHING`,
      ).bind(applicant.userId, applicant.email, applicant.name),
      db.prepare(
        `INSERT INTO ogrenci_profilleri (id, kullanici_id, ogrenci_no, bolum)
         VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`,
      ).bind(applicant.studentId, applicant.userId, `DEMO-${applicant.studentId.slice(-4).toUpperCase()}`, applicant.department),
      db.prepare(
        `INSERT INTO gonullu_basvurulari (
          id, ogrenci_id, etkinlik_id, motivasyon_notu, durum, basvuru_tarihi
        ) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`,
      ).bind(applicant.id, applicant.studentId, featuredEventId, applicant.motivation, applicant.status, applicant.date),
    );
  }
  statements.push(
    db.prepare(
      `UPDATE etkinlikler
       SET organizator_id = COALESCE(organizator_id, ?)
       WHERE id = ?`,
    ).bind(ownerId, featuredEventId),
  );
  await db.batch(statements);
}

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json({ success: false, message: "Organizatör paneli için giriş yapmalısınız." }, { status: 401 });
  }
  try {
    const db = await getDatabase();
    await ensureOrganizerUser(db, user);
    await ensureDemoData(db, organizerDatabaseId(user));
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
    ).bind(featuredEventId, userDatabaseId(user)).all<Record<string, unknown>>();

    const interests = Object.fromEntries(demoApplicants.map((item) => [item.id, item.interests]));
    const applications = rows.results.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      department: String(row.department),
      motivation: String(row.motivation),
      status: String(row.status),
      applicationDate: String(row.application_date),
      approvedMinutes: Number(row.approved_minutes),
      interests: interests[String(row.id)] ?? ["Gönüllülük", "Kampüs"],
    }));
    return Response.json({
      success: true,
      data: {
        event: { id: featuredEventId, name: "Yapay Zekâ ile İyilik Hackathonu", capacity: 12 },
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
        op.kullanici_id, oz.id AS organizer_id
       FROM gonullu_basvurulari gb
       JOIN ogrenci_profilleri op ON op.id = gb.ogrenci_id
       JOIN etkinlikler e ON e.id = gb.etkinlik_id
       JOIN organizator_profilleri oz ON oz.id = e.organizator_id
       WHERE gb.id = ? AND oz.kullanici_id = ? LIMIT 1`,
    ).bind(applicationId, userDatabaseId(user)).first<{
      id: string; durum: string; ogrenci_id: string; etkinlik_id: string;
      kullanici_id: string; organizer_id: string;
    }>();
    if (!application) {
      return Response.json({ success: false, message: "Başvuru bulunamadı." }, { status: 404 });
    }

    if (action === "status") {
      const status = typeof body.status === "string" ? body.status : "";
      if (!["DEGERLENDIRMEDE", "ONAYLANDI", "YEDEK", "REDDEDILDI"].includes(status)) {
        return Response.json({ success: false, message: "Geçersiz başvuru durumu." }, { status: 400 });
      }
      const label = status === "DEGERLENDIRMEDE" ? "Beklemede" : status === "ONAYLANDI" ? "Onaylandı" : status === "YEDEK" ? "Yedek" : "Reddedildi";
      await db.batch([
        db.prepare(
          `UPDATE gonullu_basvurulari
           SET durum = ?, degerlendirilme_tarihi = CURRENT_TIMESTAMP,
             degerlendiren_organizator_id = ?
           WHERE id = ?`,
        ).bind(status, application.organizer_id, applicationId),
        db.prepare(
          `INSERT INTO bildirimler (id, kullanici_id, baslik, aciklama, baglanti)
           VALUES (?, ?, 'Başvuru durumun güncellendi', ?, '/profil#basvurular')`,
        ).bind(crypto.randomUUID(), application.kullanici_id, `Başvurun ${label.toLocaleLowerCase("tr-TR")} olarak güncellendi.`),
      ]);
      return Response.json({ success: true, message: `Başvuru ${label.toLocaleLowerCase("tr-TR")} olarak güncellendi.` });
    }

    if (action === "attendance") {
      const minutes = Math.round(Number(body.minutes));
      if (application.durum !== "ONAYLANDI") {
        return Response.json({ success: false, message: "Saat onayı için başvuru önce onaylanmalıdır." }, { status: 409 });
      }
      if (!Number.isFinite(minutes) || minutes < 30 || minutes > 960) {
        return Response.json({ success: false, message: "Gönüllülük süresi 30 dakika ile 16 saat arasında olmalıdır." }, { status: 400 });
      }
      await db.batch([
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
