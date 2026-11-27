"use client";

/* eslint-disable @next/next/no-img-element */

import { ChevronLeft, ChevronRight, Images, LoaderCircle, Upload, X } from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { SiteLoginModal } from "@/components/site-login-modal";
import { useSksEvents } from "@/lib/use-sks-events";

type AlbumPhoto = {
  id: string;
  mediaUrl: string;
  caption: string;
  author: string;
  createdAt: string;
  canDelete?: boolean;
};
type Album = { id: string; name: string; photos: AlbumPhoto[] };

export function CampusStories() {
  const { events, loading: eventsLoading, error: eventsError } = useSksEvents();
  const fileInput = useRef<HTMLInputElement>(null);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [eventId, setEventId] = useState("");
  const [caption, setCaption] = useState("");
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const selectedAlbum = albums.find((album) => album.id === selectedAlbumId);
  const selectedPhoto = selectedAlbum?.photos[photoIndex];

  async function loadAlbums() {
    try {
      const response = await fetch("/api/hikayeler", { cache: "no-store" });
      const result = await response.json() as { success: boolean; data?: { albums: Album[] }; message?: string };
      if (!response.ok || !result.success) throw new Error(result.message || "Albümler yüklenemedi.");
      setAlbums(result.data?.albums ?? []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Albümler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void loadAlbums(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  useEffect(() => {
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") { setUploadOpen(false); setSelectedAlbumId(null); }
    }
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, []);

  async function chooseFile() {
    if (!events.length) { setMessage(eventsError || "SKS etkinlikleri henüz yüklenmedi."); return; }
    try {
      const response = await fetch("/api/oturum", { cache: "no-store" });
      const account = await response.json() as { authenticated?: boolean; isTest?: boolean };
      if (!account.authenticated) { setLoginOpen(true); return; }
      if (account.isTest) { setMessage("Test hesabıyla herkese açık albüme fotoğraf eklenemez."); return; }
      if (!eventId) setEventId(events[0].id);
      fileInput.current?.click();
    } catch {
      setMessage("Oturum kontrol edilemedi. Lütfen yeniden deneyin.");
    }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0];
    event.target.value = "";
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type) || next.size > 5 * 1024 * 1024) {
      setMessage("Fotoğraf JPG, PNG veya WebP ve en fazla 5 MB olmalıdır.");
      return;
    }
    setFile(next);
    setPreviewUrl(URL.createObjectURL(next));
    setUploadOpen(true);
    setMessage("");
  }

  function resetUpload() {
    setUploadOpen(false);
    setFile(null);
    setCaption("");
    setPreviewUrl("");
  }

  async function submitPhoto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    setUploading(true);
    setMessage("");
    try {
      const form = new FormData();
      form.set("photo", file);
      form.set("eventId", eventId || events[0]?.id || "");
      form.set("caption", caption);
      const response = await fetch("/api/hikayeler", { method: "POST", body: form });
      const result = await response.json() as { success: boolean; message?: string };
      if (!response.ok || !result.success) throw new Error(result.message || "Fotoğraf yüklenemedi.");
      resetUpload();
      setMessage(result.message || "Fotoğraf albüme eklendi.");
      await loadAlbums();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Fotoğraf yüklenemedi.");
    } finally {
      setUploading(false);
    }
  }

  async function deletePhoto() {
    if (!selectedPhoto?.canDelete) return;
    const response = await fetch(`/api/hikayeler?media=${encodeURIComponent(selectedPhoto.id)}`, { method: "DELETE" });
    if (!response.ok) { setMessage("Fotoğraf kaldırılamadı. Lütfen yeniden deneyin."); return; }
    setSelectedAlbumId(null);
    setMessage("Fotoğraf albümden kaldırıldı.");
    await loadAlbums();
  }

  return <>
    <section className="stories-hero">
      <div>
        <p className="eyebrow"><Images aria-hidden="true" size={16} /> Kampüs hikâyeleri</p>
        <h1>Kampüsten kalan kareler.</h1>
        <p>SKS etkinliklerinde çekilen fotoğrafları etkinlik albümlerinde keşfet. Eklenen fotoğraflar 24 saat sonra kaybolmaz.</p>
      </div>
      <div className="story-upload-action">
        <input ref={fileInput} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={onFileChange} tabIndex={-1} />
        <button className="primary-button" type="button" onClick={() => void chooseFile()} disabled={eventsLoading || !events.length}><Upload aria-hidden="true" size={17} /> Fotoğraf ekle</button>
        {message && <span role="status">{message}</span>}
      </div>
    </section>

    <section className="album-section" aria-labelledby="album-list-title">
      <div className="section-heading"><div><p className="eyebrow">Etkinlik arşivi</p><h2 id="album-list-title">Fotoğraf albümleri</h2></div><p className="album-note">Fotoğraflar SKS etkinliklerine göre bir araya gelir. Paylaşım, etkinliğe katılımın doğrulandığı anlamına gelmez.</p></div>
      {loading && <p role="status">Albümler yükleniyor…</p>}
      {!loading && !albums.length && <p className="album-empty paper-card">Henüz fotoğraf eklenmedi. İlk kareyi paylaşarak bir etkinlik albümü başlatabilirsin.</p>}
      <div className="album-grid">
        {albums.map((album) => <article className="album-card paper-card" key={album.id}>
          <button className="album-cover" type="button" onClick={() => { setSelectedAlbumId(album.id); setPhotoIndex(0); }} aria-label={`${album.name} albümünü aç`}>
            <img src={album.photos[0].mediaUrl} alt={`${album.name} albümünün kapak fotoğrafı`} />
            <span>{album.photos.length} fotoğraf</span>
          </button>
          <div><p>SKS etkinlik albümü</p><h3>{album.name}</h3><button className="secondary-button" type="button" onClick={() => { setSelectedAlbumId(album.id); setPhotoIndex(0); }}>Albümü aç</button></div>
        </article>)}
      </div>
    </section>

    {uploadOpen && <div className="modal-backdrop story-modal-backdrop" role="presentation"><section className="story-upload-modal" role="dialog" aria-modal="true" aria-labelledby="album-upload-title">
      <button className="modal-close" type="button" aria-label="Pencereyi kapat" onClick={resetUpload}><X aria-hidden="true" /></button>
      <p className="eyebrow">Etkinlik albümü</p><h2 id="album-upload-title">Fotoğrafını ekle</h2>
      <p className="story-modal-intro">Fotoğraf ve adının kısaltılmış biçimi herkese açık albümde kalıcı olarak görünür. Yüklediğin fotoğrafı daha sonra kaldırabilirsin.</p>
      {previewUrl && <img className="story-upload-preview" src={previewUrl} alt="Yüklenecek fotoğrafın önizlemesi" />}
      <form onSubmit={(event) => void submitPhoto(event)}>
        <label>SKS etkinliği<select value={eventId || events[0]?.id || ""} onChange={(event) => setEventId(event.target.value)}>{events.map((item) => <option value={item.id} key={item.id}>{item.title} · {item.day}</option>)}</select></label>
        <label>Kısa açıklama <span>{caption.length}/180</span><textarea value={caption} maxLength={180} rows={3} placeholder="Bu karede neler oldu?" onChange={(event) => setCaption(event.target.value)} /></label>
        <div className="story-upload-buttons"><button className="secondary-button" type="button" onClick={() => void chooseFile()}>Fotoğrafı değiştir</button><button className="primary-button" type="submit" disabled={uploading}>{uploading ? <LoaderCircle className="spin-icon" aria-hidden="true" size={17} /> : <Upload aria-hidden="true" size={17} />}{uploading ? "Yükleniyor…" : "Albüme ekle"}</button></div>
      </form>
    </section></div>}

    {selectedAlbum && selectedPhoto && <div className="modal-backdrop album-modal-backdrop" role="presentation"><section className="album-viewer" role="dialog" aria-modal="true" aria-labelledby="album-viewer-title">
      <button className="album-viewer-close" type="button" aria-label="Albümü kapat" onClick={() => setSelectedAlbumId(null)}><X aria-hidden="true" /></button>
      <header><p className="eyebrow">Etkinlik albümü</p><h2 id="album-viewer-title">{selectedAlbum.name}</h2></header>
      <div className="album-photo-stage">
        <button type="button" aria-label="Önceki fotoğraf" disabled={selectedAlbum.photos.length < 2} onClick={() => setPhotoIndex((index) => (index - 1 + selectedAlbum.photos.length) % selectedAlbum.photos.length)}><ChevronLeft aria-hidden="true" /></button>
        <img src={selectedPhoto.mediaUrl} alt={selectedPhoto.caption} />
        <button type="button" aria-label="Sonraki fotoğraf" disabled={selectedAlbum.photos.length < 2} onClick={() => setPhotoIndex((index) => (index + 1) % selectedAlbum.photos.length)}><ChevronRight aria-hidden="true" /></button>
      </div>
      <p className="album-photo-caption">{selectedPhoto.caption} · {selectedPhoto.author}</p>
      <div className="album-photo-footer"><span>{photoIndex + 1} / {selectedAlbum.photos.length}</span>{selectedPhoto.canDelete && <button className="secondary-button" type="button" onClick={() => void deletePhoto()}>Fotoğrafımı kaldır</button>}</div>
    </section></div>}
    <SiteLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} returnTo="/hikayeler" />
  </>;
}
