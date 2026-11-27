import assert from "node:assert/strict";
import test from "node:test";
import { hasInappropriateLanguage, INAPPROPRIATE_LANGUAGE_MESSAGE } from "../lib/text-moderation.ts";

test("blocks Turkish profanity, insults, inflections and spaced variants", () => {
  for (const text of [
    "Bu iş çok saçma, aptalsınız.",
    "Siktir git.",
    "Şerefsiz biri.",
    "O r o s p u diye yazdı.",
    "A*m*k yazdı.",
    "Amına koydu.",
    "Piçin biri.",
    "Götünden uydurdu.",
  ]) {
    assert.equal(hasInappropriateLanguage(text), true, text);
  }
});

test("allows ordinary Turkish feedback without substring false positives", () => {
  for (const text of [
    "Götürmek için araç ayarladık.",
    "Sıkıntıları ekipçe çözdük.",
    "Çok güzel bir etkinlikti!",
    "Organizasyon ve erişilebilirlik iyiydi.",
    "Ekip arkadaşlarıma teşekkür ederim.",
    "Program kapsamında kitap topladık.",
  ]) {
    assert.equal(hasInappropriateLanguage(text), false, text);
  }
});

test("rejects abusive feed text and refuses all written event comments", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const headers = { origin: "https://test", "oai-authenticated-user-email": "student@example.edu" };

  const experience = new FormData();
  experience.set("eventName", "Örnek etkinlik");
  experience.set("experience", "Etkinlikte birisi bize şerefsiz diye hakaret etti.");
  const feedResponse = await worker.fetch(
    new Request("https://test/api/kampus-akisi", { method: "POST", headers, body: experience }),
    env,
    ctx,
  );
  assert.equal(feedResponse.status, 410);

  const story = new FormData();
  story.set("eventId", "public-event:yapay-zeka-ile-iyilik-hackathonu");
  story.set("caption", "Bu çok şerefsizce bir paylaşım.");
  const storyResponse = await worker.fetch(
    new Request("https://test/api/hikayeler", { method: "POST", headers, body: story }),
    env,
    ctx,
  );
  assert.equal(storyResponse.status, 422);
  assert.equal((await storyResponse.json()).message, INAPPROPRIATE_LANGUAGE_MESSAGE);

  const feedbackResponse = await worker.fetch(
    new Request("https://test/api/degerlendirmeler", {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify({
        eventSlug: "ornek-etkinlik",
        eventName: "Örnek etkinlik",
        organizationScore: 4,
        environmentScore: 4,
        comment: "Bu organizasyon tam bir s i k t i r durumuydu.",
      }),
    }),
    env,
    ctx,
  );
  assert.equal(feedbackResponse.status, 400);
  assert.match((await feedbackResponse.json()).message, /Yalnızca yıldız puanı/);
});
