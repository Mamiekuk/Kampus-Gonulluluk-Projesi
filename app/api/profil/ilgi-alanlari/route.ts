import { getChatGPTUser } from "@/app/chatgpt-auth";
import { interestOptions } from "@/lib/demo-data";
import {
  ensureAuthenticatedUser,
  getDatabase,
  studentDatabaseId,
} from "@/lib/organization-db";

const allowedInterests = new Set<string>(interestOptions);

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json(
      { success: false, message: "İlgi alanlarını görmek için giriş yapmalısınız." },
      { status: 401 },
    );
  }
  try {
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const rows = await db.prepare(
      `SELECT ia.ad
       FROM ogrenci_ilgi_alanlari oia
       JOIN ilgi_alanlari ia ON ia.id = oia.ilgi_alani_id
       WHERE oia.ogrenci_id = ?
       ORDER BY ia.ad`,
    ).bind(studentDatabaseId(user)).all<{ ad: string }>();
    return Response.json({
      success: true,
      data: { interests: rows.results.map((row) => row.ad) },
    });
  } catch {
    return Response.json(
      { success: false, message: "İlgi alanları yüklenemedi." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const user = await getChatGPTUser();
  if (!user) {
    return Response.json(
      { success: false, message: "Değişiklikleri kaydetmek için giriş yapmalısınız." },
      { status: 401 },
    );
  }
  try {
    const body = await request.json() as { interests?: unknown };
    const interests = Array.isArray(body.interests)
      ? [...new Set(body.interests.filter(
          (item): item is string => typeof item === "string" && allowedInterests.has(item),
        ))].slice(0, 10)
      : [];
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const studentId = studentDatabaseId(user);
    const statements = [
      db.prepare("DELETE FROM ogrenci_ilgi_alanlari WHERE ogrenci_id = ?").bind(studentId),
    ];
    for (const interest of interests) {
      const interestId = `interest:${interest}`;
      statements.push(
        db.prepare(
          `INSERT INTO ilgi_alanlari (id, ad)
           VALUES (?, ?) ON CONFLICT(ad) DO NOTHING`,
        ).bind(interestId, interest),
        db.prepare(
          `INSERT INTO ogrenci_ilgi_alanlari (ogrenci_id, ilgi_alani_id)
           SELECT ?, id FROM ilgi_alanlari WHERE ad = ?
           ON CONFLICT(ogrenci_id, ilgi_alani_id) DO NOTHING`,
        ).bind(studentId, interest),
      );
    }
    await db.batch(statements);
    return Response.json({ success: true, data: { interests } });
  } catch {
    return Response.json(
      { success: false, message: "İlgi alanları kaydedilemedi. Yeniden deneyin." },
      { status: 500 },
    );
  }
}
