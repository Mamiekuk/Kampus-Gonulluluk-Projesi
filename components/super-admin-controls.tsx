"use client";

import { useCallback, useEffect, useState } from "react";

type Student = { id: string; name: string; email: string; balance: number };
type Photo = { id: string; caption: string | null; createdAt: string; eventName: string; author: string };
type Correction = { id: string; studentId: string; points: number; reason: string; createdAt: string };
type Moderation = { id: string; reason: string; createdAt: string };
type Data = { success: boolean; students: Student[]; photos: Photo[]; corrections: Correction[]; moderations: Moderation[] };

export function SuperAdminControls() {
  const [data, setData] = useState<Data | null>(null);
  const [studentId, setStudentId] = useState("");
  const [points, setPoints] = useState("");
  const [reason, setReason] = useState("");
  const [photoReasons, setPhotoReasons] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/test/yonetim", { cache: "no-store" });
      if (!response.ok) throw new Error("Yönetim kayıtları yüklenemedi.");
      const result = await response.json() as Data;
      setData(result);
      setStudentId((current) => current || result.students[0]?.id || "");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Yönetim kayıtları yüklenemedi."); }
  }, []);
  useEffect(() => {
    void fetch("/api/test/yonetim", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Yönetim kayıtları yüklenemedi.");
        return response.json() as Promise<Data>;
      })
      .then((result) => { setData(result); setStudentId(result.students[0]?.id || ""); })
      .catch((error) => setMessage(error instanceof Error ? error.message : "Yönetim kayıtları yüklenemedi."));
  }, []);

  async function changePoints(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/test/yonetim", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, points: Number(points), reason }),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "Puan düzeltmesi başarısız.");
      setPoints(""); setReason(""); setMessage(result.message || "Puan düzeltildi.");
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "İşlem başarısız."); }
    finally { setBusy(false); }
  }

  async function removePhoto(photoId: string) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/test/yonetim", {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId, reason: photoReasons[photoId] || "" }),
      });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message || "Fotoğraf kaldırılamadı.");
      setMessage(result.message || "Fotoğraf kaldırıldı.");
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "İşlem başarısız."); }
    finally { setBusy(false); }
  }

  return <div style={{ display: "grid", gap: 24, marginTop: 28 }}>
    <p role="status" aria-live="polite">{message}</p>
    <section className="paper-card" style={{ padding: 24 }}>
      <h2>Öğrenci gönüllülük puanları</h2>
      <p>Yalnızca işaretli test öğrencileri listelenir. Düzeltmeler puan geçmişine gerekçesiyle eklenir.</p>
      {!data ? <p>Yükleniyor…</p> : data.students.length === 0 ? <p>Henüz test öğrencisi yok.</p> : <>
        <ul>{data.students.map((student) => <li key={student.id}>{student.name} ({student.email}) · <strong>{student.balance} puan</strong></li>)}</ul>
        <form onSubmit={changePoints} style={{ display: "grid", gap: 12, maxWidth: 560 }}>
          <label>Öğrenci <select value={studentId} onChange={(event) => setStudentId(event.target.value)} required>{data.students.map((student) => <option key={student.id} value={student.id}>{student.name} · {student.email}</option>)}</select></label>
          <label>Puan değişimi <input type="number" min="-5000" max="5000" step="1" required value={points} onChange={(event) => setPoints(event.target.value)} placeholder="Örn. 150 veya -50" /></label>
          <label>Düzeltme gerekçesi <textarea minLength={10} maxLength={500} required value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Yanlış kaydın neden düzeltildiğini yazın" /></label>
          <button className="primary-button" type="submit" disabled={busy || !studentId}>Puan düzeltmesini kaydet</button>
        </form>
        <h3>Son düzeltmeler</h3>
        {data.corrections.length ? <ul>{data.corrections.map((item) => <li key={item.id}>{item.studentId} · {item.points > 0 ? "+" : ""}{item.points} puan · {item.reason}</li>)}</ul> : <p>Henüz düzeltme yapılmadı.</p>}
      </>}
    </section>
    <section className="paper-card" style={{ padding: 24 }}>
      <h2>Kampüs albümü moderasyonu</h2>
      <p>Bu panel yalnızca test öğrencilerinin test albümüne yüklediği fotoğrafları yönetir.</p>
      {!data ? <p>Yükleniyor…</p> : data.photos.length === 0 ? <p>İncelenecek test fotoğrafı yok.</p> : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 18 }}>
        {data.photos.map((photo) => <article key={photo.id} style={{ display: "grid", gap: 10 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/hikayeler?media=${encodeURIComponent(photo.id)}`} alt={photo.caption || photo.eventName} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: 12 }} />
          <strong>{photo.eventName}</strong><span>{photo.author} · {photo.caption || "Açıklama yok"}</span>
          <label>Kaldırma gerekçesi <textarea minLength={10} maxLength={500} value={photoReasons[photo.id] || ""} onChange={(event) => setPhotoReasons((current) => ({ ...current, [photo.id]: event.target.value }))} /></label>
          <button className="secondary-button" type="button" disabled={busy || (photoReasons[photo.id] || "").trim().length < 10} onClick={() => void removePhoto(photo.id)}>Fotoğrafı kaldır</button>
        </article>)}
      </div>}
      {data && <><h3>Son kaldırma işlemleri</h3>{data.moderations.length ? <ul>{data.moderations.map((item) => <li key={item.id}>{item.reason} · {item.createdAt}</li>)}</ul> : <p>Henüz kaldırma işlemi yok.</p>}</>}
    </section>
  </div>;
}
