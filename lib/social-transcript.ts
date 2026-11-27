import type { ChatGPTUser } from "@/app/chatgpt-auth";
import { ensureAuthenticatedUser, getDatabase, studentDatabaseId } from "@/lib/organization-db";

export type TranscriptRecord = {
  eventName: string;
  eventDate: string;
  verifiedAt: string;
  verifiedBy: string;
  minutes: number;
};

export type SocialTranscript = {
  activeApplications: number;
  completedEvents: number;
  totalMinutes: number;
  records: TranscriptRecord[];
};

export async function loadSocialTranscript(user: ChatGPTUser): Promise<SocialTranscript> {
  const db = await getDatabase();
  await ensureAuthenticatedUser(db, user);
  const studentId = studentDatabaseId(user);
  const applications = await db.prepare(
    `SELECT COUNT(*) AS active
     FROM gonullu_basvurulari gb
     LEFT JOIN katilim_kayitlari kk
       ON kk.ogrenci_id = gb.ogrenci_id AND kk.etkinlik_id = gb.etkinlik_id
     WHERE gb.ogrenci_id = ?
       AND gb.durum IN ('DEGERLENDIRMEDE', 'ONAYLANDI', 'YEDEK')
       AND kk.id IS NULL`,
  ).bind(studentId).first<{ active: number }>();
  const result = await db.prepare(
    `SELECT e.faaliyet_adi AS eventName, e.baslama_tarihi AS eventDate,
       kk.dogrulama_tarihi AS verifiedAt, verifier.ad_soyad AS verifiedBy,
       kk.gonulluluk_dakikasi AS minutes
     FROM katilim_kayitlari kk
     JOIN gonullu_basvurulari gb
       ON gb.ogrenci_id = kk.ogrenci_id AND gb.etkinlik_id = kk.etkinlik_id
     JOIN etkinlikler e ON e.id = kk.etkinlik_id
     LEFT JOIN kullanicilar verifier ON verifier.id = kk.dogrulayan_id
     WHERE kk.ogrenci_id = ? AND gb.durum = 'ONAYLANDI'
       AND kk.gonulluluk_dakikasi > 0 AND kk.dogrulayan_id IS NOT NULL
     ORDER BY e.baslama_tarihi DESC, kk.dogrulama_tarihi DESC`,
  ).bind(studentId).all<{
    eventName: string; eventDate: string; verifiedAt: string;
    verifiedBy: string | null; minutes: number;
  }>();
  const records = result.results.map((row) => ({
    eventName: row.eventName,
    eventDate: row.eventDate,
    verifiedAt: row.verifiedAt,
    verifiedBy: row.verifiedBy ?? "Organizatör",
    minutes: Number(row.minutes),
  }));
  return {
    activeApplications: Number(applications?.active ?? 0),
    completedEvents: records.length,
    totalMinutes: records.reduce((sum, record) => sum + record.minutes, 0),
    records,
  };
}
