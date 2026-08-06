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
  assert.match(html, /localStorage\.getItem\('kampus-theme'\)/i);
  assert.doesNotMatch(html, /name=["']codex-preview["']/i);
});
