"use client";

/* eslint-disable @next/next/no-img-element */

import { Clock3, Images, LoaderCircle, Play, Upload, X } from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { stories as sampleStories } from "@/lib/platform-data";
import { storyEventOptions } from "@/lib/story-content";

type LiveStory = {
  id: string;
  eventName: string;
  author: string;
  caption: string;
  mediaUrl: string;
  expiresAt: string;
  createdAt: string;
  remainingLabel?: string;
};

function remainingTime(expiresAt: string, now: number) {
  const minutes = Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 60_000));
  if (minutes >= 60) return `${Math.ceil(minutes / 60)} sa.`;
  return `${minutes} dk.`;
}

export function CampusStories() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [liveStories, setLiveStories] = useState<LiveStory[]>([]);
  const [selectedStory, setSelectedStory] = useState<LiveStory | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [eventId, setEventId] = useState(storyEventOptions[0].id as string);
  const [caption, setCaption] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function loadStories() {
    try {
      const response = await fetch("/api/hikayeler", { cache: "no-store" });
      const result = await response.json() as {
        success: boolean;
        data?: { stories?: LiveStory[] };
        message?: string;
      };
      if (!response.ok || !result.success) throw new Error(result.message);
      const currentTime = Date.now();
      setLiveStories((result.data?.stories ?? [])
        .filter((story) => new Date(story.expiresAt).getTime() > currentTime)
        .map((story) => ({ ...story, remainingLabel: remainingTime(story.expiresAt, currentTime) })));
    } catch {
      setMessage("Yeni hikâyeler şu anda yüklenemedi; örnek hikâyeleri görüntüleyebilirsin.");
    }
  }

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void loadStories(), 0);
    const timer = window.setInterval(() => {
      const currentTime = Date.now();
      setLiveStories((current) => current
        .filter((story) => new Date(story.expiresAt).getTime() > currentTime)
        .map((story) => ({ ...story, remainingLabel: remainingTime(story.expiresAt, currentTime) })));
      setSelectedStory((current) => current
        ? { ...current, remainingLabel: remainingTime(current.expiresAt, currentTime) }
        : null);
    }, 30_000);
    return () => {
      window.clearTimeout(initialLoad);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    function closeWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setUploadOpen(false);
        setSelectedStory(null);
      }
    }
    window.addEventListener("keydown", closeWithEscape);
    return () => window.removeEventListener("keydown", closeWithEscape);
  }, []);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function chooseFile() {
    inputRef.current?.click();
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!nextFile) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(nextFile.type) || nextFile.size > 5 * 1024 * 1024) {
      setMessage("Görsel JPG, PNG veya WebP ve en fazla 5 MB olmalıdır.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(nextFile);
    setPreviewUrl(URL.createObjectURL(nextFile));
    setMessage("");
    setUploadOpen(true);
  }

  function resetUpload() {
    setUploadOpen(false);
    setFile(null);
    setCaption("");
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
  }

  async function submitStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    setUploading(true);
    setMessage("");
    try {
      const form = new FormData();
      form.set("photo", file);
      form.set("eventId", eventId);
      form.set("caption", caption);
      const response = await fetch("/api/hikayeler", { method: "POST", body: form });
      const result = await response.json() as { success: boolean; message?: string };
      if (!response.ok || !result.success) throw new Error(result.message);
      resetUpload();
      setMessage(result.message ?? "Hikâyen 24 saat boyunca yayında olacak.");
      await loadStories();
    } catch (error) {
      setMessage(error instanceof Error && error.message
        ? error.message
        : "Hikâye yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <section className="stories-hero">
        <div>
          <p className="eyebrow">
            <Images aria-hidden="true" size={16} /> Kampüs hikâyeleri
          </p>
          <h1>İyiliğin en canlı hâli.</h1>
          <p>
            Etkinlik gününden 24 saatlik paylaşımları izle; tamamlanan
            etkinliklerin albümlerini keşfet ve projeni sosyal ağlarında paylaş.
          </p>
        </div>
        <div className="story-upload-action">
          <input
            ref={inputRef}
            className="visually-hidden"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onFileChange}
            tabIndex={-1}
          />
          <button className="primary-button" type="button" onClick={chooseFile}>
            <Upload aria-hidden="true" size={17} /> Hikâye ekle
          </button>
          {message && <span role="status">{message}</span>}
        </div>
      </section>

      <section className="story-row" aria-label="Aktif hikâyeler">
        {liveStories.map((story) => (
          <article className="story-card story-live" key={story.id}>
            {/* Kullanıcı yüklemeleri kimlik doğrulamalı API üzerinden sunulur. */}
            <img src={story.mediaUrl} alt={`${story.eventName} hikâyesi`} />
            <div className="story-progress"><i /></div>
            <button
              className="story-play"
              type="button"
              aria-label={`${story.eventName} hikâyesini aç`}
              onClick={() => setSelectedStory(story)}
            >
              <Play aria-hidden="true" />
            </button>
            <div className="story-card-copy">
              <small>{story.author}</small>
              <h2>{story.eventName}</h2>
              <p>{story.caption}</p>
              <span><Clock3 aria-hidden="true" size={14} /> {story.remainingLabel ?? "24 sa."} sonra kalkar</span>
            </div>
          </article>
        ))}
        {sampleStories.map((story, index) => (
          <article className={`story-card story-${index + 1}`} key={story.ad}>
            <div className="story-progress"><i /></div>
            <span className="story-play"><Play aria-hidden="true" /></span>
            <div>
              <small>{story.kulup}</small>
              <h2>{story.ad}</h2>
              <p>{story.vurgu}</p>
              <span><Clock3 aria-hidden="true" size={14} /> {story.sure} sonra kalkar</span>
            </div>
          </article>
        ))}
      </section>

      {uploadOpen && (
        <div className="modal-backdrop story-modal-backdrop" role="presentation">
          <section className="story-upload-modal" role="dialog" aria-modal="true" aria-labelledby="story-upload-title">
            <button className="modal-close" type="button" aria-label="Hikâye ekleme penceresini kapat" onClick={resetUpload}>
              <X aria-hidden="true" />
            </button>
            <p className="eyebrow">24 saatlik paylaşım</p>
            <h2 id="story-upload-title">Hikâyeni hazırla</h2>
            <p className="story-modal-intro">Seçtiğin görsel 24 saat boyunca Kampüs Hikâyeleri’nde görünür, süre dolduğunda otomatik kaldırılır.</p>
            {previewUrl && <img className="story-upload-preview" src={previewUrl} alt="Yüklenecek hikâye görselinin önizlemesi" />}
            <form onSubmit={(event) => void submitStory(event)}>
              <label>
                Etkinlik
                <select value={eventId} onChange={(event) => setEventId(event.target.value)}>
                  {storyEventOptions.map((option) => <option value={option.id} key={option.id}>{option.name}</option>)}
                </select>
              </label>
              <label>
                Kısa açıklama <span>{caption.length}/180</span>
                <textarea
                  value={caption}
                  maxLength={180}
                  rows={3}
                  placeholder="Bu anda neler oldu?"
                  onChange={(event) => setCaption(event.target.value)}
                />
              </label>
              <div className="story-upload-buttons">
                <button className="secondary-button" type="button" onClick={chooseFile}>Görseli değiştir</button>
                <button className="primary-button" type="submit" disabled={uploading}>
                  {uploading ? <LoaderCircle className="spin-icon" aria-hidden="true" size={17} /> : <Upload aria-hidden="true" size={17} />}
                  {uploading ? "Yükleniyor…" : "Hikâyeyi yayınla"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedStory && (
        <div className="modal-backdrop story-viewer-backdrop" role="presentation">
          <section className="story-viewer" role="dialog" aria-modal="true" aria-labelledby="story-viewer-title">
            <button className="story-viewer-close" type="button" aria-label="Hikâyeyi kapat" onClick={() => setSelectedStory(null)}>
              <X aria-hidden="true" />
            </button>
            <img src={selectedStory.mediaUrl} alt={`${selectedStory.eventName} hikâyesi`} />
            <div className="story-viewer-copy">
              <small>{selectedStory.author}</small>
              <h2 id="story-viewer-title">{selectedStory.eventName}</h2>
              <p>{selectedStory.caption}</p>
              <span><Clock3 aria-hidden="true" size={14} /> {selectedStory.remainingLabel ?? "24 sa."} sonra kalkar</span>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
