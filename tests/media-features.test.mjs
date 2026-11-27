import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import worker from "../dist/server/index.js";

test("retired campus feed and persistent event photo albums", async () => {
  const sql = new DatabaseSync(":memory:");
  for (const file of readdirSync(new URL("../drizzle/", import.meta.url)).filter((item) => item.endsWith(".sql")).sort()) {
    sql.exec(readFileSync(new URL(`../drizzle/${file}`, import.meta.url), "utf8"));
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
      } catch (error) {
        sql.exec("ROLLBACK");
        throw error;
      }
    },
  };
  const objects = new Map();
  const BUCKET = {
    put: async (key, value, options = {}) => {
      objects.set(key, { bytes: Buffer.from(value), options });
    },
    get: async (key) => {
      const object = objects.get(key);
      if (!object) return null;
      return {
        text: async () => object.bytes.toString("utf8"),
        body: new ReadableStream({ start(controller) { controller.enqueue(object.bytes); controller.close(); } }),
        httpEtag: '"qa-test"',
        writeHttpMetadata(headers) { headers.set("content-type", object.options.httpMetadata?.contentType ?? "application/octet-stream"); },
      };
    },
    delete: async (key) => { objects.delete(key); },
  };
  const env = { DB, BUCKET, ASSETS: { fetch: async () => new Response("", { status: 404 }) } };
  globalThis.__testCloudflareEnv = env;
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const base = "https://test";
  async function call(path, { method = "GET", email = "qa-one@example.edu", form } = {}) {
    return worker.fetch(new Request(base + path, {
      method,
      headers: { origin: base, "oai-authenticated-user-email": email },
      ...(form ? { body: form } : {}),
    }), env, ctx);
  }
  function feedForm(name, experience, photo = null) {
    const form = new FormData();
    form.set("eventName", name);
    form.set("experience", experience);
    if (photo) form.set("photo", photo);
    return form;
  }
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9MUGYAAAAASUVORK5CYII=", "base64");
  const image = () => new File([png], "qa.png", { type: "image/png" });
  assert.equal((await call("/api/kampus-akisi", { method: "POST", form: feedForm("Kıyı temizliği", "Gönüllü ekiplerle kıyıyı temizledik.", image()) })).status, 410);
  assert.equal((await (await call("/api/kampus-akisi")).json()).data.posts.length, 0);

  function storyForm(eventId, caption) {
    const form = new FormData();
    form.set("eventId", eventId);
    form.set("caption", caption);
    form.set("photo", image());
    return form;
  }
  const storyOptions = [
    ["sks:qa-story-one", "Ekip çalışmasından bir kare", "qa-one@example.edu"],
    ["sks:qa-story-two", "Sahilden bir kare", "qa-two@example.edu"],
    ["sks:qa-story-one", "Ekip fotoğrafından ikinci kare", "qa-one@example.edu"],
  ];
  await BUCKET.put("integrations/sks-event-calendar-v1.json", JSON.stringify({
    fetchedAt: new Date().toISOString(),
    events: storyOptions.map(([id], index) => ({
      id, title: index ? "Kıyı Temizliği" : "Teknoloji Atölyesi", club: "TEST Topluluk",
      day: "2026-11-04", end: "2026-11-04", time: "12:00", place: "Kampüs",
      type: "Atölye", detailsUrl: "https://sks.erdogan.edu.tr/tr/page/etkinlik-takvimi/6468",
      decisionUrl: null,
    })),
  }), { httpMetadata: { contentType: "application/json" } });
  const storyIds = [];
  for (const [eventId, caption, email] of storyOptions) {
    const response = await call("/api/hikayeler", { method: "POST", email, form: storyForm(eventId, caption) });
    assert.equal(response.status, 201, JSON.stringify(await response.clone().json()));
    storyIds.push((await response.json()).data.id);
  }
  const stories = await (await call("/api/hikayeler", { email: "qa-two@example.edu" })).json();
  assert.equal(stories.data.albums.length, 2);
  assert.equal(stories.data.albums.find((album) => album.id === "sks:qa-story-one").photos.length, 2);
  assert.equal(stories.data.albums.find((album) => album.id === "sks:qa-story-one").photos[0].canDelete, false);
  assert.equal(stories.data.albums.find((album) => album.id === "sks:qa-story-two").photos[0].canDelete, true);
  const publicAlbums = await worker.fetch(new Request(base + "/api/hikayeler"), env, ctx);
  assert.equal(publicAlbums.status, 200);
  assert.equal((await publicAlbums.json()).data.albums.length, 2);
  assert.equal((await call(`/api/hikayeler?media=${storyIds[0]}`)).status, 200);
  const persistentKey = sql.prepare("SELECT r2_yolu FROM medya_icerikleri WHERE id = ?").get(storyIds[0]).r2_yolu;
  sql.prepare("UPDATE medya_icerikleri SET expires_at = ? WHERE id = ?").run("2020-01-01T00:00:00.000Z", storyIds[0]);
  const afterExpiry = await (await call("/api/hikayeler")).json();
  assert.equal(afterExpiry.data.albums.length, 2);
  assert.equal(objects.has(persistentKey), true);
  assert.equal((await call(`/api/hikayeler?media=${storyIds[0]}`)).status, 200);
  assert.equal((await call(`/api/hikayeler?media=${storyIds[0]}`, { method: "DELETE", email: "qa-two@example.edu" })).status, 404);
  assert.equal((await call(`/api/hikayeler?media=${storyIds[0]}`, { method: "DELETE", email: "qa-one@example.edu" })).status, 200);
  assert.equal(objects.has(persistentKey), false);
  assert.equal((await call(`/api/hikayeler?media=${storyIds[0]}`)).status, 404);
  assert.equal((await call("/api/hikayeler", { method: "POST", form: storyForm("unknown", "Geçersiz") })).status, 400);

  const firstUser = sql.prepare("SELECT id FROM kullanicilar WHERE email = ?").get("qa-one@example.edu").id;
  const secondUser = sql.prepare("SELECT id FROM kullanicilar WHERE email = ?").get("qa-two@example.edu").id;
  sql.prepare("INSERT INTO bildirimler (id, kullanici_id, baslik, aciklama, baglanti) VALUES (?, ?, ?, ?, ?)")
    .run("qa-notification-one", firstUser, "TEST duyuru", "Birinci kullanıcıya özel", "/profil");
  sql.prepare("INSERT INTO bildirimler (id, kullanici_id, baslik, aciklama, baglanti) VALUES (?, ?, ?, ?, ?)")
    .run("qa-notification-two", secondUser, "TEST ikinci duyuru", "İkinci kullanıcıya özel", "/profil");
  const firstNotifications = await (await call("/api/bildirimler")).json();
  assert.deepEqual(firstNotifications.data.map((item) => item.id), ["qa-notification-one"]);
  const secondNotifications = await (await call("/api/bildirimler", { email: "qa-two@example.edu" })).json();
  assert.deepEqual(secondNotifications.data.map((item) => item.id), ["qa-notification-two"]);
  const markAsFirst = (id) => worker.fetch(new Request(base + "/api/bildirimler", {
    method: "PATCH", headers: { origin: base, "oai-authenticated-user-email": "qa-one@example.edu", "content-type": "application/json" },
    body: JSON.stringify({ id }),
  }), env, ctx);
  assert.equal((await markAsFirst("qa-notification-two")).status, 404);
  assert.equal((await markAsFirst("qa-notification-one")).status, 200);
  assert.equal((await (await call("/api/bildirimler")).json()).data[0].read, true);
  sql.close();
});
