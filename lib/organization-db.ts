import type { ChatGPTUser } from "@/app/chatgpt-auth";

export type DatabaseBinding = import("@cloudflare/workers-types").D1Database;

export const featuredEventId = "public-event:yapay-zeka-ile-iyilik-hackathonu";

export async function getDatabase(): Promise<DatabaseBinding> {
  const { env } = await import("cloudflare:workers");
  if (!env.DB) throw new Error("Veritabanı bağlantısı kullanılamıyor.");
  return env.DB;
}

export function userDatabaseId(user: ChatGPTUser) {
  return `chatgpt:${user.id}`;
}

export function studentDatabaseId(user: ChatGPTUser) {
  return `student:${user.id}`;
}

export function organizerDatabaseId(user: ChatGPTUser) {
  return `organizer:${user.id}`;
}

export async function ensureAuthenticatedUser(
  db: DatabaseBinding,
  user: ChatGPTUser,
) {
  await db.batch([
    db.prepare(
      `INSERT INTO kullanicilar (id, email, ad_soyad, rol)
       VALUES (?, ?, ?, 'OGRENCI')
       ON CONFLICT(id) DO UPDATE SET
         email = excluded.email,
         ad_soyad = excluded.ad_soyad,
         updated_at = CURRENT_TIMESTAMP`,
    ).bind(userDatabaseId(user), user.email, user.displayName),
    db.prepare(
      `INSERT INTO ogrenci_profilleri (id, kullanici_id, ogrenci_no, bolum)
       VALUES (?, ?, 'DOĞRULAMA-BEKLİYOR', 'Bölüm bilgisi bekleniyor')
       ON CONFLICT(id) DO NOTHING`,
    ).bind(studentDatabaseId(user), userDatabaseId(user)),
  ]);
}

export async function ensureOrganizerUser(
  db: DatabaseBinding,
  user: ChatGPTUser,
) {
  await db.batch([
    db.prepare(
      `INSERT INTO kullanicilar (id, email, ad_soyad, rol)
       VALUES (?, ?, ?, 'ORGANIZATOR')
       ON CONFLICT(id) DO UPDATE SET
         email = excluded.email,
         ad_soyad = excluded.ad_soyad,
         rol = 'ORGANIZATOR',
         updated_at = CURRENT_TIMESTAMP`,
    ).bind(userDatabaseId(user), user.email, user.displayName),
    db.prepare(
      `INSERT INTO organizator_profilleri (id, kullanici_id, birim, unvan)
       VALUES (?, ?, 'Kampüs Gönüllülük Topluluğu', 'Etkinlik yöneticisi')
       ON CONFLICT(id) DO UPDATE SET birim = excluded.birim`,
    ).bind(organizerDatabaseId(user), userDatabaseId(user)),
  ]);
}

export function eventInsertStatement(
  db: DatabaseBinding,
  event: { id: string; slug: string; name: string },
) {
  return db.prepare(
    `INSERT INTO etkinlikler (
      id, faaliyet_id, faaliyet_adi, ulusal_uluslararasi, faaliyet_turu,
      etkinlik_temasi, baslama_tarihi, kalite_kulturunu_yayginlastirma_amaci,
      yurt_disi_katilimci_sayisi, duzenleyen_birim, faaliyet_yurutucusu,
      kariyer_merkezi_faaliyeti, bagimlilikla_mucadele_faaliyeti,
      dezavantajli_gruplara_yonelik, sektor_is_birligi, yarisma_turu,
      katilim_turu, web_sayfasi_linki, cikti_aciklamasi, gonullu_kontenjani
    ) VALUES (?, ?, ?, 'Ulusal', 'Sosyal Sorumluluk', 'Toplumsal Fayda',
      '2026-08-12T10:00:00.000Z', 1, 0, 'Öğrenci Toplulukları Koordinatörlüğü',
      'Öğrenci Topluluğu', 0, 0, 0, 0, 'Yarışma İçermiyor', 'Yüz Yüze', ?,
      'Ölçülebilir toplumsal etki ve gönüllü katılımı.', 30)
    ON CONFLICT(id) DO UPDATE SET faaliyet_adi = excluded.faaliyet_adi`,
  ).bind(
    event.id,
    `WEB-${event.slug}`,
    event.name,
    `/etkinlikler/${event.slug}`,
  );
}
