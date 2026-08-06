import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  ensureAuthenticatedUser,
  getDatabase,
  userDatabaseId,
} from "@/lib/organization-db";

function cleanSkills(value: unknown) {
  return Array.isArray(value)
    ? [...new Set(value.filter((item): item is string => typeof item === "string")
        .map((item) => item.trim().slice(0, 60)).filter(Boolean))].slice(0, 8)
    : [];
}

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ success: false, message: "Giriş yapmalısınız." }, { status: 401 });
  try {
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    const rows = await db.prepare(
      `SELECT beceri, kaynak_etkinlik FROM kullanici_becerileri
       WHERE kullanici_id = ? ORDER BY created_at DESC`,
    ).bind(userDatabaseId(user)).all<{ beceri: string; kaynak_etkinlik: string }>();
    return Response.json({ success: true, data: { skills: rows.results } });
  } catch {
    return Response.json({ success: false, message: "Beceriler yüklenemedi." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ success: false, message: "Giriş yapmalısınız." }, { status: 401 });
  try {
    const body = await request.json() as Record<string, unknown>;
    const skills = cleanSkills(body.skills);
    const projectName = typeof body.projectName === "string"
      ? body.projectName.trim().slice(0, 180)
      : "Gönüllülük projesi";
    if (skills.length < 2) {
      return Response.json({ success: false, message: "En az iki geçerli beceri gerekli." }, { status: 400 });
    }
    const db = await getDatabase();
    await ensureAuthenticatedUser(db, user);
    await db.batch(skills.map((skill) =>
      db.prepare(
        `INSERT INTO kullanici_becerileri (kullanici_id, beceri, kaynak_etkinlik)
         VALUES (?, ?, ?)
         ON CONFLICT(kullanici_id, beceri) DO UPDATE SET
           kaynak_etkinlik = excluded.kaynak_etkinlik`,
      ).bind(userDatabaseId(user), skill, projectName),
    ));
    return Response.json({ success: true, data: { skills } });
  } catch {
    return Response.json({ success: false, message: "Beceriler kaydedilemedi." }, { status: 500 });
  }
}
