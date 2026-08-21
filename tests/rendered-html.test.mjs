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

test("sends anonymous visitors to the standalone student entry", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    runtimeEnv(),
    executionContext,
  );

  assert.equal(response.status, 307);
  assert.equal(new URL(response.headers.get("location")).pathname, "/giris");
});

test("renders the standalone student entry without site navigation", async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(
    new Request("http://localhost/giris", { headers: { accept: "text/html" } }),
    runtimeEnv(),
    executionContext,
  );

  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Kampüs hesabınla/);
  assert.match(html, /Öğrenci hesabıyla giriş yap/);
  assert.match(html, /Üniversite iletişim bilgileri/);
  assert.match(html, /Kampüste gönüllülüğün güvenilir buluşma noktası/);
  assert.match(html, /Erişilebilirlik Beyanı/);
  assert.doesNotMatch(html, /class="site-header"/);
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

test("protects volunteer and organizer application APIs", async () => {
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

  assert.equal(studentResponse.status, 401);
  assert.equal(organizerResponse.status, 401);
});

test("protects profile, feedback, feed and announcement writes", async () => {
  const worker = await loadWorker();
  const requests = [
    new Request("http://localhost/api/profil/ilgi-alanlari", { method: "GET" }),
    new Request("http://localhost/api/profil/beceriler", { method: "GET" }),
    new Request("http://localhost/api/kampus-akisi", { method: "GET" }),
    new Request("http://localhost/api/hikayeler", { method: "GET" }),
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
  assert.match(storiesHtml, /Tamamlanan projeler/);
  assert.match(storiesHtml, /Instagram Story/);
  assert.match(storiesHtml, /LinkedIn/);
  assert.match(storiesHtml, /Kampüs Akışı/);
  assert.match(storiesHtml, /Hikâye ekle/);
  assert.match(storiesHtml, /Albümü aç/);
  assert.match(storiesHtml, /24 saatlik paylaşımları/);
  assert.doesNotMatch(storiesHtml, /İsimsiz paylaş/);

  const rewardsHtml = await rewardsResponse.text();
  assert.match(rewardsHtml, /Kazanılan rozetler/);
  assert.match(rewardsHtml, /Instagram Story/);
  assert.match(rewardsHtml, /Kampüs kahvesi/);
  assert.match(rewardsHtml, /RTEÜ kırtasiye seti/);
  assert.match(rewardsHtml, /RTEÜ tişört ve şapka seti/);
  assert.match(rewardsHtml, /Çaykur Rizespor forması/);
  assert.match(rewardsHtml, /750(?:<!-- -->)? puan/);
  assert.match(rewardsHtml, /1500(?:<!-- -->)? puan/);
  assert.match(rewardsHtml, /3500(?:<!-- -->)? puan/);
  assert.doesNotMatch(rewardsHtml, /Çaykur çay hediye paketi/);
  assert.doesNotMatch(rewardsHtml, /Bahar festivali bileti/);

  const campusPlusHtml = await campusPlusResponse.text();
  assert.match(campusPlusHtml, /Kampüste yap, keşfet, yararlan/);
  assert.match(campusPlusHtml, /Bugün ne yapmak istersin/);
  assert.match(campusPlusHtml, /Kampüs\+ avantajları/);
  assert.match(campusPlusHtml, /Kazanılan rozetler/);
});

test("renders proximity, feedback, skills and goodness assistant surfaces", async () => {
  const worker = await loadWorker();
  const headers = {
    accept: "text/html",
    "oai-authenticated-user-email": "ogrenci@universite.edu.tr",
  };
  const [home, map, profile, eventDetail, academic] = await Promise.all([
    worker.fetch(new Request("http://localhost/", { headers }), runtimeEnv(), executionContext),
    worker.fetch(new Request("http://localhost/harita", { headers }), runtimeEnv(), executionContext),
    worker.fetch(new Request("http://localhost/profil", { headers }), runtimeEnv(), executionContext),
    worker.fetch(new Request("http://localhost/etkinlikler/yapay-zeka-ile-iyilik-hackathonu", { headers }), runtimeEnv(), executionContext),
    worker.fetch(new Request("http://localhost/akademik", { headers }), runtimeEnv(), executionContext),
  ]);
  assert.equal(home.status, 200);
  assert.equal(map.status, 200);
  assert.equal(profile.status, 200);
  assert.equal(eventDetail.status, 200);
  assert.equal(academic.status, 200);
  assert.match(await home.text(), /Kişiselleştirilmiş İyilik Asistanı/);
  const mapHtml = await map.text();
  assert.match(mapHtml, /İnteraktif gönüllülük haritası/);
  assert.match(mapHtml, /Yakınımdaki fırsatlar/);
  assert.match(mapHtml, /Zihni Derin Yerleşkesi/);
  assert.match(mapHtml, /OpenStreetMap katkıcıları/);
  assert.match(mapHtml, /Grup oluştur/);
  const profileHtml = await profile.text();
  assert.match(profileHtml, /Deneyimini değerlendir/);
  assert.match(profileHtml, /AI beceri çıkarımı/);
  assert.doesNotMatch(profileHtml, /Anonim gönder/);
  assert.match(profileHtml, /PDF raporu indir/);
  assert.match(profileHtml, /ogrenci@universite\.edu\.tr(?:<!-- -->)? için onaylanan 32 saat/);
  assert.doesNotMatch(profileHtml, /Elif Yılmaz/);
  const detailHtml = await eventDetail.text();
  assert.match(detailHtml, /Sağlık, Kültür ve Spor Daire Başkanlığı/);
  assert.match(detailHtml, /sks@erdogan.edu.tr/);
  assert.doesNotMatch(await academic.text(), /PDF raporu indir/);
});

test("routes event drafts through the configured Qwen model", async () => {
  const worker = await loadWorker();
  const originalFetch = globalThis.fetch;
  let upstreamUrl = "";
  let upstreamBody;
  globalThis.fetch = async (input, init) => {
    upstreamUrl = typeof input === "string" ? input : input.url;
    upstreamBody = JSON.parse(init.body);
    return Response.json({
      choices: [{
        message: {
          content: JSON.stringify({
            title: "Yeşil Kampüs Dayanışma Günü",
            organizer: "Öğrenci Toplulukları Koordinatörlüğü",
            capacity: 24,
            description: "Kampüste ekip tabanlı çevre görevleri ve ölçülebilir atık azaltma çalışması.",
            tags: ["Çevre", "Dayanışma"],
          }),
        },
      }],
    });
  };

  try {
    const response = await worker.fetch(
      new Request("http://localhost/api/yapay-zeka", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "oai-authenticated-user-email": "ogrenci@universite.edu.tr",
        },
        body: JSON.stringify({ task: "event_draft", input: { keywords: "çevre, kampüs" } }),
      }),
      runtimeEnv(),
      executionContext,
    );
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(upstreamUrl, "https://yz.gamehost.dev/v1/chat/completions");
    assert.equal(upstreamBody.model, "qwen/qwen3.5-9b");
    assert.equal(upstreamBody.reasoning_effort, "none");
    assert.equal(result.success, true);
    assert.equal(result.data.title, "Yeşil Kampüs Dayanışma Günü");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
