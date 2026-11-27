"use client";

import { useEffect, useState } from "react";

type Overview = {
  accounts: Array<{ email: string; rol: string }>;
  events: Array<{ id: string; name: string; applications: number; attendance: number }>;
  ratings: number;
};

export function TestOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    void fetch("/api/test/ozet", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Test kayıtları yüklenemedi.");
        return response.json() as Promise<Overview>;
      })
      .then(setData)
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Test kayıtları yüklenemedi."));
  }, []);
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p role="status">Test kayıtları yükleniyor…</p>;
  return <div style={{ display: "grid", gap: 20, marginTop: 28 }}>
    <section className="paper-card" style={{ padding: 24 }}>
      <h2>Hesaplar</h2>
      <ul>{data.accounts.map((account) => <li key={account.email}>{account.rol} · {account.email}</li>)}</ul>
    </section>
    <section className="paper-card" style={{ padding: 24 }}>
      <h2>Test etkinlikleri</h2>
      <ul>{data.events.map((event) => <li key={event.id}>{event.name} · {event.applications} başvuru · {event.attendance} katılım onayı</li>)}</ul>
      <p>{data.ratings} yıldız değerlendirmesi kaydedildi.</p>
    </section>
  </div>;
}
