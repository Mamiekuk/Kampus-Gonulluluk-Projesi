import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "cloudflare:workers") return { url: "test:cloudflare", shortCircuit: true };
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url === "test:cloudflare") return { format: "module", source: "export const env = globalThis.__testCloudflareEnv;", shortCircuit: true };
    return next(url, context);
  },
});

import worker from "../dist/server/index.js";

test("super admin manages only marked test students and album photos", async () => {
  const sql = new DatabaseSync(":memory:");
  for (const file of readdirSync(new URL("../drizzle/", import.meta.url)).filter((item) => item.endsWith(".sql")).sort()) {
    sql.exec(readFileSync(new URL("../drizzle/" + file, import.meta.url), "utf8"));
  }
  function prepare(query, args = []) {
    return {
      bind: (...values) => prepare(query, values),
      first: async () => sql.prepare(query).get(...args) ?? null,
      all: async () => ({ results: sql.prepare(query).all(...args) }),
      run: async () => ({ success: true, meta: sql.prepare(query).run(...args) }),
    };
  }
  const DB = {
    prepare,
    batch: async (statements) => {
      sql.exec("BEGIN");
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        sql.exec("COMMIT");
        return results;
      } catch (error) { sql.exec("ROLLBACK"); throw error; }
    },
  };
  const objects = new Map();
  const env = {
    DB,
    BUCKET: {
      put: async (key, bytes) => { objects.set(key, bytes); },
      get: async (key) => objects.has(key) ? {
        body: new Blob([objects.get(key)]).stream(), httpEtag: '"test"',
        text: async () => String(objects.get(key)),
        writeHttpMetadata: (headers) => headers.set("content-type", "image/png"),
      } : null,
      delete: async (key) => { objects.delete(key); },
    },
    TEST_SUPER_ADMIN_HASH: createHash("sha256").update("super-secret-local").digest("hex"),
    TEST_ADMIN_HASH: createHash("sha256").update("old-admin-secret").digest("hex"),
    TEST_STUDENT_HASH: createHash("sha256").update("student-secret-local").digest("hex"),
    TEST_SESSION_SECRET: "local-only-session-secret",
    ASSETS: { fetch: async () => new Response("", { status: 404 }) },
  };
  globalThis.__testCloudflareEnv = env;
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  async function call(path, { method = "GET", cookie = "", body, headers = {} } = {}) {
    return worker.fetch(new Request("https://test" + path, {
      method,
      headers: { origin: "https://test", cookie, ...headers, ...(body === undefined ? {} : { "content-type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }), env, ctx);
  }
  async function login(email, password) {
    const response = await call("/api/hesap/giris", { method: "POST", body: { email, password } });
    assert.equal(response.status, 200);
    return response.headers.get("set-cookie").split(";")[0];
  }

  assert.equal((await call("/api/hesap/giris", { method: "POST", body: { email: "admin.test@kampus.example", password: "old-admin-secret" } })).status, 401);
  const superAdmin = await login("superadmin.test@kampus.example", "super-secret-local");
  const student = await login("ogrenci.test@kampus.example", "student-secret-local");
  assert.equal((await call("/test-yonetim", { cookie: superAdmin })).status, 200);
  assert.equal((await call("/test-yonetim", { cookie: student })).status, 404);
  assert.equal((await call("/api/test/yonetim", { cookie: student })).status, 403);
  assert.deepEqual(sql.prepare("SELECT rol FROM kullanicilar WHERE id LIKE 'chatgpt:kampus-test-%' ORDER BY rol").all().map((row) => row.rol), ["OGRENCI", "SUPER_ADMIN"]);
  assert.equal((await call("/api/organizasyon/basvurular", { cookie: student })).status, 403);
  const fixture = await (await call("/api/organizasyon/basvurular", { cookie: superAdmin })).json();
  assert.equal(fixture.data.events.length, 3);
  const overview = await (await call("/api/test/ozet", { cookie: superAdmin })).json();
  assert.equal(overview.accounts.length, 2);
  assert.equal(overview.events.length, 3);

  const studentId = "chatgpt:kampus-test-student-v2";
  assert.equal((await call("/api/puanlar", { method: "POST", cookie: student, body: { action: "test-complete", projectId: "orientation" } })).status, 200);
  const start = (await (await call("/api/puanlar", { cookie: student })).json()).balance;
  assert.ok(start > 0);
  assert.equal((await call("/api/test/yonetim", { method: "POST", cookie: student, body: { studentId, points: 25, reason: "Onaylı test düzeltmesi" } })).status, 403);
  assert.equal((await call("/api/test/yonetim", { method: "POST", cookie: superAdmin, body: { studentId: "chatgpt:real-student", points: 25, reason: "Gerçek hesaba yanlış işlem" } })).status, 400);
  assert.equal((await call("/api/test/yonetim", { method: "POST", cookie: superAdmin, body: { studentId, points: -start - 1, reason: "Eksi bakiye engellenmeli" } })).status, 409);
  assert.equal((await call("/api/test/yonetim", { method: "POST", cookie: superAdmin, body: { studentId, points: 25, reason: "Eksik test katılımı düzeltmesi" } })).status, 200);
  const updated = (await (await call("/api/puanlar", { cookie: student })).json()).balance;
  assert.equal(updated, start + 25);
  assert.equal(sql.prepare("SELECT COUNT(*) AS total FROM puan_hareketleri WHERE referans_turu='SUPER_ADMIN_DUZELTME'").get().total, 1);

  const eventId = "sks:qa-test-album";
  objects.set("integrations/sks-event-calendar-v1.json", JSON.stringify({
    fetchedAt: new Date().toISOString(), events: [{
      id: eventId, title: "Test Atölyesi", club: "Test Topluluğu", day: "2026-11-04", end: "2026-11-04",
      time: "12:00", place: "Kampüs", type: "Atölye",
      detailsUrl: "https://sks.erdogan.edu.tr/tr/page/etkinlik-takvimi/6468", decisionUrl: null,
    }],
  }));
  const form = new FormData();
  form.set("eventId", eventId);
  form.set("caption", "Test albümü fotoğrafı");
  form.set("photo", new File([Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9MUGYAAAAASUVORK5CYII=", "base64")], "test.png", { type: "image/png" }));
  const upload = await worker.fetch(new Request("https://test/api/hikayeler", { method: "POST", headers: { origin: "https://test", cookie: student }, body: form }), env, ctx);
  assert.equal(upload.status, 201, JSON.stringify(await upload.clone().json()));
  const photoId = (await upload.json()).data.id;
  assert.match(photoId, /^test-photo:/);
  const key = sql.prepare("SELECT r2_yolu FROM medya_icerikleri WHERE id=?").get(photoId).r2_yolu;
  assert.match(key, /^test-albums\//);
  assert.equal((await call(`/api/hikayeler?media=${encodeURIComponent(photoId)}`)).status, 404);
  assert.equal((await call(`/api/hikayeler?media=${encodeURIComponent(photoId)}`, { cookie: student })).status, 200);
  const publicAlbum = await (await call("/api/hikayeler")).json();
  assert.equal(publicAlbum.data.albums.some((album) => album.photos.some((photo) => photo.id === photoId)), false);
  const manager = await (await call("/api/test/yonetim", { cookie: superAdmin })).json();
  assert.equal(manager.photos.length, 1);
  assert.equal(manager.students.find((item) => item.id === studentId).balance, start + 25);
  assert.equal((await call("/api/test/yonetim", { method: "DELETE", cookie: student, body: { photoId, reason: "Uygunsuz test fotoğrafı" } })).status, 403);
  assert.equal((await call("/api/test/yonetim", { method: "DELETE", cookie: superAdmin, body: { photoId: "real-photo", reason: "Gerçek kayıt korunmalı" } })).status, 400);
  assert.equal((await call("/api/test/yonetim", { method: "DELETE", cookie: superAdmin, body: { photoId, reason: "Uygunsuz test fotoğrafı kaldırıldı" } })).status, 200);
  assert.equal(sql.prepare("SELECT COUNT(*) AS total FROM medya_icerikleri WHERE id=?").get(photoId).total, 0);
  assert.equal(sql.prepare("SELECT COUNT(*) AS total FROM bildirimler WHERE id LIKE 'test-moderation:%'").get().total, 1);
  assert.equal(objects.has(key), false);
  sql.close();
});
