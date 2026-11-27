import assert from "node:assert/strict";
import test from "node:test";
import worker from "../dist/server/index.js";

const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
const ctx = { waitUntil() {}, passThroughOnException() {} };

test("all principal site pages render their named feature areas", async () => {
  const pages = [
    ["/", "Kampüs etkinlik takvimi"],
    ["/etkinlikler", "Etkinlik"],
    ["/etkinlikler/kiyi-temizligi-dayanisma-gunu", "Güncel takvime git"],
    ["/kampus-plus", "Kampüs+"],
    ["/kulupler", "topluluk"],
    ["/harita", "harita"],
    ["/hikayeler", "Hikâye"],
    ["/liderlik", "lider"],
    ["/akademik", "AKTS"],
    ["/oduller", "puan"],
    ["/dashboard", "Başvuru yönetimi"],
    ["/giris", "TEST HESABI GİRİŞİ"],
  ];
  for (const [path, keyword] of pages) {
    const response = await worker.fetch(new Request("https://test" + path, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), new RegExp(keyword, "i"), path);
  }
  const retiredCreatePage = await worker.fetch(new Request("https://test/etkinlikler/yeni", { headers: { accept: "text/html" } }), env, ctx);
  assert.equal(retiredCreatePage.status, 307);
  assert.equal(retiredCreatePage.headers.get("location"), "/etkinlikler");
  const profile = await worker.fetch(new Request("https://test/profil", { headers: {
    accept: "text/html", "oai-authenticated-user-email": "student@example.edu",
  } }), env, ctx);
  assert.equal(profile.status, 200);
  assert.match(await profile.text(), /Deneyimini değerlendir/);
});
