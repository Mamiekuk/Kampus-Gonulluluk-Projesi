import assert from "node:assert/strict";
import test from "node:test";

test("SKS calendar refreshes its cache and keeps the last valid records on source failure", async () => {
  const rows = [
    { id: "qa-0", title: "Geçmiş Buluşma", club: "Çevre Topluluğu", day: "2020-01-01", end: "2020-01-01", status: "approved", verified: true },
    { id: "qa-1", title: "Kıyı Temizliği", club: "Çevre Topluluğu", day: "2099-11-05", end: "2099-11-05", status: "approved", verified: true },
    { id: "qa-2", title: "Kodlama Atölyesi", club: "Teknoloji Topluluğu", day: "2099-11-08", end: "2099-11-08", status: "approved", verified: true },
    { id: "qa-3", title: "Fidan Dikimi", club: "Doğa Topluluğu", day: "2099-11-12", end: "2100-02-12", status: "approved", verified: true },
  ];
  const html = `<script id="takvim-iyilestirme-js">(()=>{const rows=${JSON.stringify(rows)};const root=null;})();</script>`;
  const originalFetch = globalThis.fetch;
  let fetchCount = 0;
  let failSource = false;
  let stored = null;
  globalThis.fetch = async () => {
    fetchCount++;
    if (failSource) throw new Error("SKS unavailable");
    return new Response(html, { status: 200, headers: { "content-type": "text/html" } });
  };
  const env = {
    BUCKET: {
      get: async () => stored ? { text: async () => stored } : null,
      put: async (_key, value) => { stored = String(value); },
    },
    ASSETS: { fetch: async () => new Response("", { status: 404 }) },
  };
  globalThis.__testCloudflareEnv = env;
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const call = async () => worker.fetch(new Request("https://test/api/sks-takvim"), env, ctx);
  try {
    const first = await (await call()).json();
    assert.equal(first.success, true);
    assert.equal(first.data.length, 4);
    assert.equal(first.stale, false);
    const second = await (await call()).json();
    assert.equal(second.fetchedAt, first.fetchedAt);
    assert.equal(fetchCount, 1);
    const mobile = await (await worker.fetch(new Request("https://test/api/mobil/etkinlikler"), env, ctx)).json();
    assert.equal(mobile.success, true);
    assert.equal(mobile.pagination.total, 4);
    assert.deepEqual(mobile.data.map((event) => event.id), ["sks:qa-1", "sks:qa-2", "sks:qa-3", "sks:qa-0"]);
    assert.equal(mobile.data[0].unit, "Çevre Topluluğu");

    stored = JSON.stringify({ events: first.data, fetchedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() });
    failSource = true;
    const stale = await (await call()).json();
    assert.equal(stale.success, true);
    assert.equal(stale.stale, true);
    assert.equal(stale.data.length, 4);
    assert.equal(fetchCount, 2);

    stored = null;
    const unavailable = await call();
    assert.equal(unavailable.status, 502);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
