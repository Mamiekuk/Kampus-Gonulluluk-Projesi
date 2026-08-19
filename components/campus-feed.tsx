"use client";

import { Camera, CheckCircle2, Heart, ImagePlus, Send, Sparkles } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { usePreferences } from "@/components/ui-preferences";

type FeedPost = {
  id: string;
  eventName: string;
  experience: string;
  author: string;
  photoUrl: string | null;
  skills: string[];
  createdAt: string;
};

const samplePosts: FeedPost[] = [
  { id: "sample-1", eventName: "Kıyı Dayanışması", experience: "Bir sabah içinde yalnızca kıyıyı değil, birlikte hareket etme biçimimizi de değiştirdik. Görev paylaşımı sayesinde ölçülebilir bir sonuç çıkardık.", author: "Deniz K.", photoUrl: null, skills: ["Ekip Çalışması", "Sorumluluk"], createdAt: "2026-08-04" },
  { id: "sample-2", eventName: "Çocuklar İçin Kodlama", experience: "Çocukların ilk oyunlarını çalıştırdığı an bütün hazırlığa değdi. Karmaşık bir konuyu sade anlatmanın ne kadar önemli olduğunu gördüm.", author: "Zeynep A.", photoUrl: null, skills: ["İletişim", "Mentorluk"], createdAt: "2026-08-02" },
];

export function CampusFeed() {
  const { locale } = usePreferences();
  const [posts, setPosts] = useState<FeedPost[]>(samplePosts);
  const [eventName, setEventName] = useState("Kıyı Temizliği Dayanışma Günü");
  const [experience, setExperience] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setEventName((current) => ["Kıyı Temizliği Dayanışma Günü", "Coastal Cleanup Solidarity Day"].includes(current)
      ? locale === "en" ? "Coastal Cleanup Solidarity Day" : "Kıyı Temizliği Dayanışma Günü"
      : current);
  }, [locale]);
  const [liked, setLiked] = useState<string[]>([]);

  async function loadPosts() {
    try {
      const response = await fetch("/api/kampus-akisi");
      const result = await response.json() as { success: boolean; data?: { posts: FeedPost[] } };
      if (response.ok && result.success && result.data?.posts.length) {
        setPosts([...result.data.posts, ...samplePosts]);
      }
    } catch {
      // The sample feed remains available if the network is temporarily unavailable.
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void loadPosts(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const form = new FormData();
      form.set("eventName", eventName);
      form.set("experience", experience);
      if (photo) form.set("photo", photo);
      const response = await fetch("/api/kampus-akisi", { method: "POST", body: form });
      const result = await response.json() as { success: boolean; message?: string };
      if (!response.ok || !result.success) throw new Error(result.message ?? "Paylaşım kaydedilemedi.");
      setMessage(result.message ?? "Deneyimin yayınlandı.");
      setExperience("");
      setPhoto(null);
      await loadPosts();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Paylaşım kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="campus-feed-section" aria-labelledby="campus-feed-title">
      <div className="section-heading">
        <div><p className="eyebrow">Gönüllü deneyimleri</p><h2 id="campus-feed-title">Kampüs Akışı</h2></div>
        <p className="campus-feed-note">Tamamladığın projeden bir kareyi ve sende bıraktığı izi paylaş.</p>
      </div>
      <div className="campus-feed-layout">
        <form className="feed-composer paper-card" onSubmit={submit}>
          <span className="feed-composer-icon"><Camera aria-hidden="true" /></span>
          <h3>Deneyimini paylaş</h3>
          <label>Etkinlik<input value={eventName} onChange={(event) => setEventName(event.target.value)} required /></label>
          <label>Kısa deneyim yazın<textarea rows={5} minLength={20} maxLength={1800} value={experience} placeholder="Bu projede ne öğrendin, neye katkı sundun?" onChange={(event) => setExperience(event.target.value)} required /></label>
          <label className="feed-photo-input"><ImagePlus aria-hidden="true" size={18} /><span>{photo ? photo.name : "Fotoğraf ekle (en fazla 5 MB)"}</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} /></label>
          <button className="primary-button" type="submit" disabled={busy}><Send aria-hidden="true" size={17} /> {busy ? "Yayınlanıyor…" : "Akışta paylaş"}</button>
          {message && <p className="feed-success" role="status"><CheckCircle2 aria-hidden="true" size={17} /> {message}</p>}
          {error && <p className="feed-error" role="alert">{error}</p>}
        </form>
        <div className="feed-post-list">
          {posts.map((post, index) => (
            <article className="feed-post paper-card" key={post.id}>
              <div className="feed-post-top"><span>{post.author.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</span><div><strong>{post.author}</strong><small>{post.eventName}</small></div><time>{new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" }).format(new Date(post.createdAt))}</time></div>
              <div className={`feed-post-media feed-media-${(index % 3) + 1}`} style={post.photoUrl ? { backgroundImage: `url(${post.photoUrl})` } : undefined}><span><Sparkles aria-hidden="true" /> {post.eventName}</span></div>
              <p>{post.experience}</p>
              {post.skills.length > 0 && <div className="feed-skills">{post.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>}
              <button className={liked.includes(post.id) ? "feed-like is-liked" : "feed-like"} type="button" onClick={() => setLiked((current) => current.includes(post.id) ? current.filter((id) => id !== post.id) : [...current, post.id])}><Heart aria-hidden="true" size={18} /> {liked.includes(post.id) ? "İlham verdi" : "Destekle"}</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
