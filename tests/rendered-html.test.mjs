import assert from "node:assert/strict";
import test from "node:test";

test("renders the production home page with direct hero imagery and theme setup", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^text\/html\b/i,
  );
  const html = await response.text();
  assert.match(html, /<title>Kampüs Gönüllülük<\/title>/i);
  assert.match(html, /<img[^>]+src=["']\/images\/student-collaboration\.webp["']/i);
  assert.match(html, /localStorage\.getItem\('kampus-theme'\)/i);
  assert.doesNotMatch(html, /name=["']codex-preview["']/i);
});
