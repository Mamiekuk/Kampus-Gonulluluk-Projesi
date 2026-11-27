import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  ensureOrganizerUser,
  featuredEventId,
  getDatabase,
  organizerDatabaseId,
  userDatabaseId,
} from "@/lib/organization-db";

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json(
      { success: false, message: "Duyuru göndermek için giriş yapmalısınız." },
      { status: 401 },
    );
  }
  try {
    const body = await request.json() as Record<string, unknown>;
    const title = clean(body.title, 120);
    const message = clean(body.message, 1600);
    const whatsappLink = clean(body.whatsappLink, 260);
    const requestedChannels = Array.isArray(body.channels)
      ? body.channels.filter((item): item is string =>
          typeof item === "string" && ["IN_APP", "EMAIL", "SMS"].includes(item),
        )
      : [];
    const channels = [...new Set(["IN_APP", ...requestedChannels])];
    if (title.length < 3 || message.length < 10) {
      return Response.json(
        { success: false, message: "Başlık ve bilgilendirme mesajını tamamlayın." },
        { status: 400 },
      );
    }
    if (whatsappLink && !/^https:\/\/(chat\.)?whatsapp\.com\//i.test(whatsappLink)) {
      return Response.json(
        { success: false, message: "Geçerli bir WhatsApp grup davet bağlantısı girin." },
        { status: 400 },
      );
    }
    const db = await getDatabase();
    await ensureOrganizerUser(db, user);
    const eventId = clean(body.eventId, 160)
      || (user.isTest ? `test-event:test-${user.testRole?.toLowerCase()}` : featuredEventId);
    const ownedEvent = await db.prepare(
      `SELECT e.id FROM etkinlikler e
       JOIN organizator_profilleri oz ON oz.id = e.organizator_id
       WHERE e.id = ? AND oz.kullanici_id = ? LIMIT 1`,
    ).bind(eventId, userDatabaseId(user)).first<{ id: string }>();
    if (!ownedEvent || (user.isTest && !eventId.startsWith(`test-event:test-${user.testRole?.toLowerCase()}`))) {
      return Response.json({ success: false, message: "Etkinlik bulunamadı." }, { status: 404 });
    }
    const recipients = await db.prepare(
      `SELECT u.id AS user_id, u.email, u.ad_soyad AS name
       FROM gonullu_basvurulari gb
       JOIN ogrenci_profilleri op ON op.id = gb.ogrenci_id
       JOIN kullanicilar u ON u.id = op.kullanici_id
       JOIN etkinlikler e ON e.id = gb.etkinlik_id
       JOIN organizator_profilleri oz ON oz.id = e.organizator_id
       WHERE gb.etkinlik_id = ? AND gb.durum = 'ONAYLANDI'
         AND oz.kullanici_id = ?
       ORDER BY u.ad_soyad`,
    ).bind(eventId, userDatabaseId(user)).all<{
      user_id: string;
      email: string;
      name: string;
    }>();
    if (!recipients.results.length) {
      return Response.json(
        { success: false, message: "Duyuru gönderilecek onaylı öğrenci bulunmuyor." },
        { status: 409 },
      );
    }
    const notificationText = whatsappLink
      ? `${message}\nWhatsApp daveti: ${whatsappLink}`
      : message;
    const announcementId = crypto.randomUUID();
    await db.batch([
      db.prepare(
        `INSERT INTO toplu_duyurular (
          id, etkinlik_id, organizator_id, baslik, mesaj, kanallar,
          whatsapp_davet_linki, alici_sayisi
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        announcementId,
        eventId,
        organizerDatabaseId(user),
        title,
        message,
        JSON.stringify(channels),
        whatsappLink || null,
        recipients.results.length,
      ),
      ...recipients.results.map((recipient) =>
        db.prepare(
          `INSERT INTO bildirimler (id, kullanici_id, baslik, aciklama, baglanti)
           VALUES (?, ?, ?, ?, ?)`,
        ).bind(
          crypto.randomUUID(),
          recipient.user_id,
          title,
          notificationText,
          "/profil",
        ),
      ),
    ]);
    return Response.json({
      success: true,
      data: {
        recipientCount: recipients.results.length,
        emails: channels.includes("EMAIL")
          ? recipients.results.map((recipient) => recipient.email)
          : [],
        smsProviderRequired: channels.includes("SMS"),
        whatsappLink: whatsappLink || null,
      },
      message: `${recipients.results.length} onaylı öğrenciye site içi duyuru gönderildi.`,
    });
  } catch {
    return Response.json(
      { success: false, message: "Toplu duyuru gönderilemedi." },
      { status: 500 },
    );
  }
}
