import assert from "node:assert/strict";
import test from "node:test";
import { parseRteuCommunities } from "../lib/rteu-communities.ts";

function sourceHtml(count) {
  const rows = Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    return `<tr><td data-label="Sıra">${number}</td><td data-label="Topluluk Adı / Resmî İletişim"><a href="https://club${number}-topluluk.erdogan.edu.tr">Topluluk ${number}</a><span class="resmi"><a href="mailto:club${number}.topluluk@erdogan.edu.tr">club${number}.topluluk@erdogan.edu.tr</a></span></td><td>Başkan</td></tr>`;
  }).join("");
  return `<div><span>Son güncelleme: 11 Kasım 2026</span><table aria-label="Öğrenci toplulukları iletişim listesi"><tbody>${rows}</tbody></table></div>`;
}

test("SKS community parser reads names, official links and club emails", () => {
  const parsed = parseRteuCommunities(sourceHtml(101));
  assert.equal(parsed.communities.length, 101);
  assert.equal(parsed.sourceUpdated, "11 Kasım 2026");
  assert.deepEqual(parsed.communities[0], {
    sira: 1, ad: "Topluluk 1", url: "https://club1-topluluk.erdogan.edu.tr/",
    email: "club1.topluluk@erdogan.edu.tr",
  });
  assert.throws(() => parseRteuCommunities("<html></html>"), /bulunamadı/);
  assert.throws(() => parseRteuCommunities(sourceHtml(2)), /eksik/);
  const unsafe = sourceHtml(101).replace("https://club1-topluluk.erdogan.edu.tr", "javascript:alert(1)").replace("mailto:club1.topluluk@erdogan.edu.tr", "mailto:outside@example.com");
  const first = parseRteuCommunities(unsafe).communities[0];
  assert.equal(first.url, "");
  assert.equal(first.email, "");
});

test("reads the redesigned SKS contact table without aria label or tbody", () => {
  const rows = Array.from({ length: 101 }, (_, i) => `<tr><td>${i + 1}</td><td><strong><a href="https://club${i}-topluluk.erdogan.edu.tr">Topluluk ${i}</a></strong><div class="sub contact-subline"><a href="mailto:club${i}.topluluk@erdogan.edu.tr">Resmî iletişim</a></div></td><td>Başkan</td><td><a href="mailto:person@erdogan.edu.tr">Kişisel iletişim</a></td></tr>`).join("");
  const html = `<table><tr><td>İlgisiz tablo</td></tr></table><span>Son güncelleme: 27 Kasım 2026</span><table style="width:100%"><thead><tr><th>Sıra</th><th>Topluluk Adı / Resmî İletişim</th><th>Topluluk Başkanı</th></tr></thead>${rows}</table>`;
  const parsed = parseRteuCommunities(html);
  assert.equal(parsed.communities.length, 101);
  assert.equal(parsed.sourceUpdated, "27 Kasım 2026");
  assert.equal(parsed.communities[0].ad, "Topluluk 0");
  assert.equal(parsed.communities[0].email, "club0.topluluk@erdogan.edu.tr");
  const noLink = html.replace('<a href="https://club0-topluluk.erdogan.edu.tr">Topluluk 0</a>', 'Topluluk 0');
  assert.equal(parseRteuCommunities(noLink).communities[0].ad, "Topluluk 0");
});

test("community directory refreshes hourly and marks its fallback as stale", async () => {
  const originalFetch = globalThis.fetch;
  let fetchCount = 0;
  let fail = false;
  let count = 101;
  let stored = null;
  globalThis.fetch = async () => {
    fetchCount++;
    if (fail) throw new Error("SKS unavailable");
    return new Response(sourceHtml(count), { status: 200, headers: { "content-type": "text/html" } });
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
  const call = async () => worker.fetch(new Request("https://test/api/kulupler"), env, ctx);
  try {
    const first = await (await call()).json();
    assert.equal(first.success, true);
    assert.equal(first.stale, false);
    assert.equal(first.data.length, 101);
    assert.equal((await (await call()).json()).data.length, 101);
    assert.equal(fetchCount, 1);

    stored = JSON.stringify({ communities: first.data, sourceUpdated: first.sourceUpdated, fetchedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() });
    fail = true;
    const stale = await (await call()).json();
    assert.equal(stale.stale, true);
    assert.equal(stale.data.length, 101);

    fail = false;
    count = 102;
    const refreshed = await (await call()).json();
    assert.equal(refreshed.stale, false);
    assert.equal(refreshed.data.length, 102);
    stored = null;
    fail = true;
    assert.equal((await call()).status, 502);
  } finally { globalThis.fetch = originalFetch; }
});
