import assert from "node:assert/strict";
import test from "node:test";

async function loadWorker() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${Math.random()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker;
}

function runtimeEnv() {
  return {
    ASSETS: {
      fetch: async () => new Response("Not found", { status: 404 }),
    },
  };
}

const executionContext = {
  waitUntil() {},
  passThroughOnException() {},
};

test("shows the public home page to anonymous visitors", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    runtimeEnv(),
    executionContext,
  );

  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Kampüs etkinlik takvimi/);
  assert.match(html, /Etkinlikleri keşfet/);
  assert.match(html, /Resmî takvimi takip et/);
  assert.doesNotMatch(html, /class="profile-avatar" href="\/profil"/);
});

test("redirects anonymous profile visitors to sign-in and back to the profile", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("http://localhost/profil", { headers: { accept: "text/html" } }),
    runtimeEnv(),
    executionContext,
  );

  assert.equal(response.status, 307);
  const location = new URL(response.headers.get("location"), "http://localhost");
  assert.equal(location.pathname, "/signin-with-chatgpt");
  assert.equal(location.searchParams.get("return_to"), "/profil");
});

test("keeps archived event details public without an application form", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("http://localhost/etkinlikler/yapay-zeka-ile-iyilik-hackathonu", { headers: { accept: "text/html" } }),
    runtimeEnv(),
    executionContext,
  );
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Güncel takvime git/);
  assert.doesNotMatch(html, /Gönüllü Ol/);
});

test("shows the dedicated test-account sign-in without blocking the public home page", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("http://localhost/giris", { headers: { accept: "text/html" } }),
    runtimeEnv(),
    executionContext,
  );

  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /TEST HESABI GİRİŞİ/);
  assert.match(html, /Süper admin veya öğrenci test hesabınızla giriş yapın/);
});

test("renders the home page after student sign-in", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("http://localhost/", {
      headers: {
        accept: "text/html",
        "oai-authenticated-user-email": "ogrenci@universite.edu.tr",
      },
    }),
    runtimeEnv(),
    executionContext,
  );

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>Kampüs Gönüllülük<\/title>/i);
  assert.match(html, /<img[^>]+src=["']\/images\/student-collaboration\.webp["']/i);
  assert.match(html, /document\.documentElement\.dataset\.theme='dark'/i);
  assert.doesNotMatch(html, /localStorage\.getItem\('kampus-theme'\)/i);
  assert.match(html, /rteu-logo-official-horizontal\.png/i);
  assert.doesNotMatch(html, /name=["']codex-preview["']/i);
});

test("protects AI operations from anonymous requests", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("http://localhost/api/yapay-zeka", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ task: "event_draft", input: { keywords: "çevre, kampüs" } }),
    }),
    runtimeEnv(),
    executionContext,
  );

  assert.equal(response.status, 401);
});

test("rejects cross-site changes before reaching account data", async () => {
  const worker = await loadWorker();
  for (const path of ["/api/degerlendirmeler", "/api/kampus-akisi", "/api/organizasyon/duyurular"]) {
    const response = await worker.fetch(new Request(`http://localhost${path}`, {
      method: "POST",
      headers: { origin: "https://other.example", "oai-authenticated-user-email": "qa@example.edu" },
      body: new FormData(),
    }), runtimeEnv(), executionContext);
    assert.equal(response.status, 403, path);
  }
});

test("closes new student applications and protects organizer records", async () => {
  const worker = await loadWorker();
  const [studentResponse, organizerResponse] = await Promise.all([
    worker.fetch(
      new Request("http://localhost/api/basvurular", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          eventSlug: "yapay-zeka-ile-iyilik-hackathonu",
          eventName: "Yapay Zekâ ile İyilik Hackathonu",
          motivation: "Toplumsal fayda için gönüllü olarak katkı sunmak istiyorum.",
        }),
      }),
      runtimeEnv(),
      executionContext,
    ),
    worker.fetch(
      new Request("http://localhost/api/organizasyon/basvurular"),
      runtimeEnv(),
      executionContext,
    ),
  ]);

  assert.equal(studentResponse.status, 410);
  assert.equal(organizerResponse.status, 401);
});

test("protects profile, feedback, feed and announcement writes", async () => {
  const worker = await loadWorker();
  const requests = [
    new Request("http://localhost/api/profil/ilgi-alanlari", { method: "GET" }),
    new Request("http://localhost/api/profil/beceriler", { method: "GET" }),
    new Request("http://localhost/api/kampus-akisi", { method: "GET" }),
    new Request("http://localhost/api/hikayeler", { method: "POST" }),
    new Request("http://localhost/api/degerlendirmeler", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    }),
    new Request("http://localhost/api/organizasyon/duyurular", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    }),
  ];
  const responses = await Promise.all(
    requests.map((request) => worker.fetch(request, runtimeEnv(), executionContext)),
  );
  responses.forEach((response) => assert.equal(response.status, 401));
});

test("renders mobile organizer management and social sharing surfaces", async () => {
  const worker = await loadWorker();
  const signedInHeaders = {
    accept: "text/html",
    "oai-authenticated-user-email": "organizator@universite.edu.tr",
  };
  const [dashboardResponse, storiesResponse, rewardsResponse, campusPlusResponse] = await Promise.all([
    worker.fetch(
      new Request("http://localhost/dashboard", { headers: signedInHeaders }),
      runtimeEnv(),
      executionContext,
    ),
    worker.fetch(
      new Request("http://localhost/hikayeler", { headers: signedInHeaders }),
      runtimeEnv(),
      executionContext,
    ),
    worker.fetch(
      new Request("http://localhost/oduller", { headers: signedInHeaders }),
      runtimeEnv(),
      executionContext,
    ),
    worker.fetch(
      new Request("http://localhost/kampus-plus", { headers: signedInHeaders }),
      runtimeEnv(),
      executionContext,
    ),
  ]);

  assert.equal(dashboardResponse.status, 200);
  assert.equal(storiesResponse.status, 200);
  assert.equal(rewardsResponse.status, 200);
  assert.equal(campusPlusResponse.status, 200);

  const dashboardHtml = await dashboardResponse.text();
  assert.match(dashboardHtml, /Kulüp &amp; STK yönetim paneli/);
  assert.match(dashboardHtml, /Başvuru yönetimi &amp; yoklama/);
  assert.match(dashboardHtml, /Yoklama &amp; saat/);
  assert.match(dashboardHtml, /Onaylı ekibe duyuru gönder/);

  const storiesHtml = await storiesResponse.text();
  assert.match(storiesHtml, /Fotoğraf albümleri/);
  assert.match(storiesHtml, /Fotoğraf ekle/);
  assert.doesNotMatch(storiesHtml, /Kampüs Akışı|24 saatlik paylaşım|Örnek hikâye/);

  const rewardsHtml = await rewardsResponse.text();
  assert.match(rewardsHtml, /Örnek rozetler/);
  assert.match(rewardsHtml, /kupon akışı yalnızca test hesabıyla denenebilir/);
  assert.match(rewardsHtml, /Kampüs kahvesi/);
  assert.match(rewardsHtml, /RTEÜ kırtasiye seti/);
  assert.match(rewardsHtml, /1 saat padel kullanımı/);
  assert.match(rewardsHtml, /1 aylık spor salonu kullanımı/);
  assert.match(rewardsHtml, /750(?:<!-- -->)? puan/);
  assert.match(rewardsHtml, /1500(?:<!-- -->)? puan/);
  assert.match(rewardsHtml, /3500(?:<!-- -->)? puan/);
  assert.doesNotMatch(rewardsHtml, /Çaykur çay hediye paketi/);
  assert.doesNotMatch(rewardsHtml, /Bahar festivali bileti/);

  const campusPlusHtml = await campusPlusResponse.text();
  assert.match(campusPlusHtml, /Kampüste yap, keşfet, yararlan/);
  assert.match(campusPlusHtml, /Bugün ne yapmak istersin/);
  assert.match(campusPlusHtml, /Etkinlik albümlerine göz at/);
  assert.doesNotMatch(campusPlusHtml, /Kampüs\+ avantajları|Örnek rozetler|Emeğini akademik kazanıma çevir/);
});

test("renders proximity, feedback, skills and goodness assistant surfaces", async () => {
  const worker = await loadWorker();
  const headers = {
    accept: "text/html",
    "oai-authenticated-user-email": "ogrenci@universite.edu.tr",
  };
  const [home, campusPlus, map, profile, eventDetail, academic] = await Promise.all([
    worker.fetch(new Request("http://localhost/", { headers }), runtimeEnv(), executionContext),
    worker.fetch(new Request("http://localhost/kampus-plus", { headers }), runtimeEnv(), executionContext),
    worker.fetch(new Request("http://localhost/harita", { headers }), runtimeEnv(), executionContext),
    worker.fetch(new Request("http://localhost/profil", { headers }), runtimeEnv(), executionContext),
    worker.fetch(new Request("http://localhost/etkinlikler/yapay-zeka-ile-iyilik-hackathonu", { headers }), runtimeEnv(), executionContext),
    worker.fetch(new Request("http://localhost/akademik", { headers }), runtimeEnv(), executionContext),
  ]);
  assert.equal(home.status, 200);
  assert.equal(campusPlus.status, 200);
  assert.equal(map.status, 200);
  assert.equal(profile.status, 200);
  assert.equal(eventDetail.status, 200);
  assert.equal(academic.status, 200);
  assert.doesNotMatch(await home.text(), /Kişiselleştirilmiş İyilik Asistanı/);
  assert.match(await campusPlus.text(), /Kişiselleştirilmiş İyilik Asistanı/);
  const mapHtml = await map.text();
  assert.match(mapHtml, /İnteraktif gönüllülük haritası/);
  assert.match(mapHtml, /Yakınımdaki fırsatlar/);
  assert.match(mapHtml, /Zihni Derin Yerleşkesi/);
  assert.match(mapHtml, /OpenStreetMap katkıcıları/);
  assert.match(mapHtml, /Grup oluştur/);
  const profileHtml = await profile.text();
  assert.match(profileHtml, /Deneyimini değerlendir/);
  assert.match(profileHtml, /Beceri önerileri/);
  assert.doesNotMatch(profileHtml, /Anonim gönder/);
  assert.match(profileHtml, /PDF raporu indir/);
  assert.match(profileHtml, /Katılım kayıtları şu anda yüklenemiyor/);
  assert.doesNotMatch(profileHtml, /32 saat|2 AKTS/);
  assert.doesNotMatch(profileHtml, /Elif Yılmaz/);
  const detailHtml = await eventDetail.text();
  assert.match(detailHtml, /Sağlık, Kültür ve Spor Daire Başkanlığı/);
  assert.match(detailHtml, /sks@erdogan.edu.tr/);
  assert.doesNotMatch(await academic.text(), /PDF raporu indir/);
});

test("rejects the retired event draft tool for authenticated users", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("http://localhost/api/yapay-zeka", {
      method: "POST",
      headers: { "content-type": "application/json", "oai-authenticated-user-email": "ogrenci@universite.edu.tr" },
      body: JSON.stringify({ task: "event_draft", input: { keywords: "çevre, kampüs" } }),
    }),
    runtimeEnv(),
    executionContext,
  );
  assert.equal(response.status, 400);
});
test("public mobile events allow anonymous reads without exposing account cookies", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(new Request("http://localhost/api/mobil/etkinlikler"), runtimeEnv(), executionContext);
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
  assert.equal(response.headers.get("access-control-allow-credentials"), null);
  assert.equal(response.headers.get("set-cookie"), null);
  assert.equal((await response.json()).success, false);
});
test("mobile event preflight advertises read-only methods", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(new Request("http://localhost/api/mobil/etkinlikler", { method: "OPTIONS" }), runtimeEnv(), executionContext);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-methods"), "GET, OPTIONS");
});
