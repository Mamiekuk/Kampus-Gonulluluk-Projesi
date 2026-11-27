import assert from "node:assert/strict";
import test from "node:test";

test("AI tools normalize varied results and exclude invented event links", async () => {
  const originalFetch = globalThis.fetch;
  let modelResult = {};
  globalThis.fetch = async () => Response.json({ choices: [{ message: { content: JSON.stringify(modelResult) } }] });
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: { fetch: async () => new Response("", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  async function run(task, input, result) {
    modelResult = result;
    const response = await worker.fetch(new Request("https://test/api/yapay-zeka", {
      method: "POST",
      headers: { origin: "https://test", "content-type": "application/json", "oai-authenticated-user-email": "qa-ai@example.edu" },
      body: JSON.stringify({ task, input }),
    }), env, ctx);
    return { status: response.status, body: await response.json() };
  }
  try {
    const draft = await run("event_draft", { keywords: "ağaç, kampüs" }, {});
    assert.equal(draft.status, 400);
    const rewrite = await run("motivation_rewrite", { eventName: "Kıyı temizliği", motivation: "Sahili temizlemek ve ekibe yardımcı olmak istiyorum." }, {
      text: "Kıyı temizliği etkinliğinde ekiple görev paylaşımı yaparak atıkları toplamak, çevreye katkı sunmak ve yeni yöntemler öğrenmek istiyorum.",
      advice: "Katkı hedefi netleşti.",
    });
    assert.equal(rewrite.status, 200);
    assert.match(rewrite.body.data.text, /Kıyı temizliği/);

    const candidates = [
      { slug: "etkinlik-a", name: "Kodlama Atölyesi", theme: "Teknoloji" },
      { slug: "etkinlik-b", name: "Fidan Dikimi", theme: "Çevre" },
    ];
    const matches = await run("event_match", { profile: "Çevre ve eğitim", events: candidates }, {
      matches: [
        { slug: "etkinlik-a", score: 55, reason: "Eğitim" },
        { slug: "olmayan-etkinlik", score: 100, reason: "Uydurma" },
        { slug: "etkinlik-b", score: 110, reason: "Çevre" },
      ],
    });
    assert.equal(matches.status, 200);
    assert.deepEqual(matches.body.data.matches.map((item) => item.slug), ["etkinlik-b", "etkinlik-a"]);
    assert.equal(matches.body.data.matches[0].score, 100);

    const assistant = await run("assistant_chat", { question: "Çevre etkinliği var mı?", events: candidates }, {
      answer: "Fidan dikimi etkinliğini inceleyebilirsin.",
      suggestions: [
        { slug: "etkinlik-b", name: "Fidan Dikimi", reason: "Çevre katkısı" },
        { slug: "olmayan-etkinlik", name: "Uydurma", reason: "Yok" },
      ],
    });
    assert.equal(assistant.status, 200);
    assert.deepEqual(assistant.body.data.suggestions.map((item) => item.slug), ["etkinlik-b"]);

    const skills = await run("skill_extract", { projectName: "Kıyı", description: "Görev dağılımı yaptık ve atıkları sınıflandırıp ekibe sunduk." }, {
      skills: ["Ekip çalışması", "İletişim", "Ekip çalışması"], summary: "İki beceri görüldü.",
    });
    assert.equal(skills.status, 200);
    assert.deepEqual(skills.body.data.skills, ["Ekip çalışması", "İletişim"]);

    const invalid = await run("event_match", { profile: "Çevre", events: candidates }, { matches: [{ slug: "olmayan-etkinlik", score: 99 }] });
    assert.equal(invalid.status, 502);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
