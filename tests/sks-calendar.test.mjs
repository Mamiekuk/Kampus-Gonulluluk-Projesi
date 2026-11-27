import assert from "node:assert/strict";
import test from "node:test";
import { groupSksEventsByStartDay, parseSksCalendar, selectSksCandidates, SKS_CALENDAR_URL } from "../lib/sks-calendar.ts";

test("reads approved SKS events and excludes unapproved or malformed records", () => {
  const rows = [
    { id: "1", title: "Çevre Buluşması", club: "Yeşil Topluluk", day: "2026-11-05", end: "2026-11-06", time: "13.00", place: "Kampüs", type: "Sosyal", status: "approved", verified: true },
    { id: "2", title: "Yayımlanmayan", day: "2026-11-07", status: "pending", verified: false },
    { id: "3", title: "Bozuk Tarih", day: "bugün", status: "approved", verified: true },
  ];
  const html = `<script id="takvim-iyilestirme-js">(()=>{const rows=${JSON.stringify(rows)};const root=null;})();</script>`;
  const events = parseSksCalendar(html);
  assert.equal(events.length, 1);
  assert.equal(events[0].title, "Çevre Buluşması");
  assert.equal(events[0].end, "2026-11-06");
  assert.equal(events[0].detailsUrl, `${SKS_CALENDAR_URL}#rk-detay-1`);
  const byDay = groupSksEventsByStartDay(events);
  assert.equal(byDay.get("2026-11-05")?.length, 1);
  assert.equal(byDay.has("2026-11-06"), false);
});

test("rejects source markup without verified calendar data", () => {
  assert.throws(() => parseSksCalendar("<html></html>"), /bulunamadı/);
});

test("reads the current SKS DATA array and preserves event IDs", () => {
  const rows = [
    { day: "2026-10-07", end: "2026-10-07", title: "Geleneksel Çiğ Köfte Partisi", club: "Fizik Tedavi ve Rehabilitasyon Topluluğu", type: "Diğer Faaliyetler", time: "17.30–21.30", place: "Güneysu Gençlik Merkezi", dkkNo: "2026/38", dkkInfo: "21.10.2026 · 2026/38 · Madde 64 · Sayfa 21", dkkUrl: "https://sks.erdogan.edu.tr/Files/ckFiles/karar.pdf" },
    { day: "2026-10-08", title: "Kararsız taslak", club: "Test", dkkNo: "", dkkInfo: "" },
  ];
  const html = `<html><script>const DATA=${JSON.stringify(rows)};const filtered=DATA;</script></html>`;
  const events = parseSksCalendar(html);
  assert.equal(events.length, 1);
  assert.equal(events[0].id, "sks:dkk38-64");
  assert.equal(events[0].detailsUrl, `${SKS_CALENDAR_URL}#rk-detay-1`);
  assert.equal(events[0].decisionUrl, "https://sks.erdogan.edu.tr/Files/ckFiles/karar.pdf#page=21");
});

test("reads an unlabelled approved rows array from the SKS page", () => {
  const rows = [
    { id: "dkk38-64", title: "Geleneksel Çiğ Köfte Partisi", club: "Fizik Tedavi ve Rehabilitasyon Topluluğu", day: "2026-10-07", end: "2026-10-07", dkkNo: "2026/38", dkkUrl: "https://sks.erdogan.edu.tr/Files/ckFiles/karar.pdf#page=21", status: "approved", verified: true },
    { id: "dkk38-65", title: "Onaysız kayıt", club: "Test", day: "2026-10-08", status: "pending", verified: false },
  ];
  const html = `<html><script>(()=>{'use strict';const rows=${JSON.stringify(rows)};})();</script></html>`;
  const events = parseSksCalendar(html);
  assert.equal(events.length, 1);
  assert.equal(events[0].id, "sks:dkk38-64");
  assert.equal(events[0].decisionUrl, rows[0].dkkUrl);
});

test("AI candidate selection searches the full current SKS list", () => {
  const events = Array.from({ length: 12 }, (_, index) => ({
    id: `sks:${index}`, title: index === 11 ? "Teknoloji Atölyesi" : `Genel Etkinlik ${index}`,
    club: "Öğrenci Topluluğu", type: "Buluşma", place: "Kampüs",
    day: `2099-11-${String(index + 1).padStart(2, "0")}`, end: `2099-11-${String(index + 1).padStart(2, "0")}`,
  }));
  assert.equal(selectSksCandidates(events, "2099-11-01", "teknoloji", 10)[0].id, "sks:11");
  assert.equal(selectSksCandidates(events, "2100-01-01", "teknoloji", 10).length, 0);
});
