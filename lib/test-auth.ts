import type { D1Database } from "@cloudflare/workers-types";

export type TestRole = "SUPER_ADMIN" | "OGRENCI";
export type TestAccount = { id: string; email: string; name: string; role: TestRole; hashKey: keyof AuthEnv };
type AuthEnv = {
  TEST_LOGIN_HASH?: string;
  TEST_SUPER_ADMIN_HASH?: string;
  TEST_STUDENT_HASH?: string;
  TEST_SESSION_SECRET?: string;
  DB: D1Database;
};

const accounts: TestAccount[] = [
  { id: "kampus-test-super-admin", email: "superadmin.test@kampus.example", name: "Test Süper Admin", role: "SUPER_ADMIN", hashKey: "TEST_SUPER_ADMIN_HASH" },
  { id: "kampus-test-student-v2", email: "ogrenci.test@kampus.example", name: "Test Öğrenci", role: "OGRENCI", hashKey: "TEST_STUDENT_HASH" },
  { id: "kampus-test-student", email: "test@kampus.example", name: "Test Öğrenci", role: "OGRENCI", hashKey: "TEST_LOGIN_HASH" },
];
const cookieName = "__Host-kampus-test";
const enc = new TextEncoder();
function hex(bytes: ArrayBuffer) { return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join(""); }
async function key(secret: string) { return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]); }
function equalHex(a: string, b: string) {
  if (a.length !== 64 || b.length !== 64) return false;
  let difference = 0;
  for (let i = 0; i < 64; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

export async function readTestSession(request: Request, env: AuthEnv): Promise<TestAccount | null> {
  if (!env.TEST_SESSION_SECRET) return null;
  const token = request.headers.get("cookie")?.split(";").map((value) => value.trim()).find((value) => value.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  if (!token || token.length > 240) return null;
  const parts = token.split(".");
  if (parts.length !== 2 && parts.length !== 3) return null;
  const [id, expires, signature] = parts.length === 2 ? ["kampus-test-student", parts[0], parts[1]] : parts;
  if (!/^\d+$/.test(expires) || !/^[a-f0-9]{64}$/.test(signature || "")) return null;
  if (Number(expires) <= Date.now() || Number(expires) > Date.now() + 604800000) return null;
  const account = accounts.find((item) => item.id === id);
  if (!account) return null;
  const bytes = Uint8Array.from(signature.match(/../g)!, (pair) => Number.parseInt(pair, 16));
  const valid = await crypto.subtle.verify("HMAC", await key(env.TEST_SESSION_SECRET), bytes, enc.encode(`${id}:${expires}`));
  return valid ? account : null;
}

async function ensureTestAccount(db: D1Database, account: TestAccount) {
  const userId = `chatgpt:${account.id}`;
  const statements = [
    db.prepare(`INSERT INTO kullanicilar (id, email, ad_soyad, rol) VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET email=excluded.email, ad_soyad=excluded.ad_soyad, rol=excluded.rol, updated_at=CURRENT_TIMESTAMP`)
      .bind(userId, account.email, account.name, account.role),
  ];
  if (account.role === "OGRENCI") {
    statements.push(db.prepare(`INSERT INTO ogrenci_profilleri (id, kullanici_id, ogrenci_no, bolum)
      VALUES (?, ?, 'TEST-OGRENCI', 'Test bölümü') ON CONFLICT(id) DO NOTHING`)
      .bind(`student:${account.id}`, userId));
  } else {
    statements.push(db.prepare(`INSERT INTO organizator_profilleri (id, kullanici_id, birim, unvan)
      VALUES (?, ?, 'Test kayıtları', ?) ON CONFLICT(id) DO NOTHING`)
      .bind(`organizer:${account.id}`, userId, "Test süper admin"));
  }
  await db.batch(statements);
}

export async function accountRequest(request: Request, env: AuthEnv): Promise<Response | null> {
  const url = new URL(request.url);
  if (!["/api/hesap/giris", "/api/hesap/cikis", "/api/hesap/ben"].includes(url.pathname)) return null;
  const fail = (message: string, status: number) => Response.json({ success: false, message }, { status, headers: { "Cache-Control": "no-store" } });
  if (url.pathname === "/api/hesap/ben") {
    if (request.method !== "GET") return fail("GET gerekli.", 405);
    const account = await readTestSession(request, env);
    return account
      ? Response.json({ success: true, role: account.role, name: account.name }, { headers: { "Cache-Control": "private, no-store" } })
      : fail("Test oturumu bulunamadı.", 401);
  }
  if (request.method !== "POST") return fail("POST gerekli.", 405);
  if (request.headers.get("origin") !== url.origin) return fail("Geçersiz istek kaynağı.", 403);
  if (url.pathname.endsWith("cikis")) return Response.json({ success: true }, { headers: { "Set-Cookie": `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`, "Cache-Control": "no-store" } });
  if (!env.TEST_SESSION_SECRET) return fail("Test girişi şu anda kullanılamıyor.", 503);
  try {
    const bucket = Math.floor(Date.now() / 900000);
    const ipHash = hex(await crypto.subtle.digest("SHA-256", enc.encode(request.headers.get("cf-connecting-ip") || "unknown")));
    const attempts = await env.DB.prepare(`INSERT INTO test_login_attempts (id, attempts, expires_at) VALUES (?, 1, ?)
      ON CONFLICT(id) DO UPDATE SET attempts = attempts + 1 RETURNING attempts`)
      .bind(`${ipHash}:${bucket}`, (bucket + 1) * 900000).first<{ attempts: number }>();
    if (!attempts || attempts.attempts > 20) return fail("Çok fazla giriş denemesi. 15 dakika sonra tekrar deneyin.", 429);
    await env.DB.prepare("DELETE FROM test_login_attempts WHERE expires_at < ?").bind(Date.now() - 900000).run();
    const raw = await request.text();
    if (raw.length > 1024) return fail("Giriş bilgileri geçersiz.", 400);
    const body = JSON.parse(raw) as Record<string, unknown>;
    const account = accounts.find((item) => item.email === String(body.email ?? "").trim().toLowerCase());
    const digest = hex(await crypto.subtle.digest("SHA-256", enc.encode(typeof body.password === "string" ? body.password : "")));
    const configuredHash = account ? String(env[account.hashKey] ?? "") : "";
    if (!account || !equalHex(digest, configuredHash)) return fail("E-posta veya şifre hatalı.", 401);
    await ensureTestAccount(env.DB, account);
    const seconds = body.remember === true ? 604800 : 28800;
    const expires = String(Date.now() + seconds * 1000);
    const signature = hex(await crypto.subtle.sign("HMAC", await key(env.TEST_SESSION_SECRET), enc.encode(`${account.id}:${expires}`)));
    return Response.json({ success: true, role: account.role }, { headers: {
      "Cache-Control": "no-store",
      "Set-Cookie": `${cookieName}=${account.id}.${expires}.${signature}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${seconds}`,
    } });
  } catch { return fail("Giriş tamamlanamadı. Lütfen tekrar deneyin.", 503); }
}
