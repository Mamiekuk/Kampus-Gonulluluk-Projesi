"use client";

import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { useEffect, useState } from "react";
import { eventAlbums } from "@/lib/story-content";
import { SocialShareButtons } from "@/components/social-share-buttons";

const albumGradients = [
  ["linear-gradient(135deg, #086e73, #44ccd6)", "linear-gradient(145deg, #079ca5, #ffe29a)", "linear-gradient(155deg, #026065, #93dbe0)", "linear-gradient(145deg, #0b7378, #b9433b)", "linear-gradient(135deg, #03575d, #68cbd1)", "linear-gradient(150deg, #147d83, #f7b76e)"],
  ["linear-gradient(135deg, #147d83, #93dbe0)", "linear-gradient(145deg, #2e8f95, #d9b879)", "linear-gradient(155deg, #026065, #68cbd1)", "linear-gradient(145deg, #08777d, #6f9684)", "linear-gradient(135deg, #03575d, #44ccd6)", "linear-gradient(150deg, #147d83, #e8d7a2)"],
  ["linear-gradient(135deg, #026065, #44ccd6)", "linear-gradient(145deg, #079ca5, #b3d98f)", "linear-gradient(155deg, #03575d, #93dbe0)", "linear-gradient(145deg, #0b7378, #f0b680)", "linear-gradient(135deg, #036b71, #68cbd1)", "linear-gradient(150deg, #147d83, #c8b6e8)"],
] as const;

export function EventAlbums() {
  const [albumIndex, setAlbumIndex] = useState<number | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const selectedAlbum = albumIndex === null ? null : eventAlbums[albumIndex];

  useEffect(() => {
    function closeWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setAlbumIndex(null);
    }
    window.addEventListener("keydown", closeWithEscape);
    return () => window.removeEventListener("keydown", closeWithEscape);
  }, []);

  function openAlbum(index: number) {
    setPhotoIndex(0);
    setAlbumIndex(index);
  }

  function movePhoto(direction: -1 | 1) {
    if (!selectedAlbum) return;
    setPhotoIndex((current) => (current + direction + selectedAlbum.moments.length) % selectedAlbum.moments.length);
  }

  return (
    <section className="album-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Tamamlanan projeler</p>
          <h2>Etkinlik albümleri</h2>
        </div>
        <p className="album-note">
          Projeni tek dokunuşla LinkedIn’de paylaş veya Instagram Story
          görselini telefonunun paylaşım menüsüne gönder.
        </p>
      </div>
      <div className="album-grid">
        {eventAlbums.map((album, index) => (
          <article className="album-card paper-card" key={album.id}>
            <div className={`album-collage album-${index + 1}`}>
              <span>{album.count} fotoğraf</span>
            </div>
            <div>
              <p>2026 Kampüs Arşivi</p>
              <h3>{album.name}</h3>
              <p className="album-description">{album.description}</p>
              <button className="secondary-button" type="button" onClick={() => openAlbum(index)}>Albümü aç</button>
              <SocialShareButtons kind="project" title={album.name} description={album.description} />
            </div>
          </article>
        ))}
      </div>

      {selectedAlbum && albumIndex !== null && (
        <div className="modal-backdrop album-modal-backdrop" role="presentation">
          <section className="album-viewer" role="dialog" aria-modal="true" aria-labelledby="album-viewer-title">
            <button className="album-viewer-close" type="button" aria-label="Albümü kapat" onClick={() => setAlbumIndex(null)}>
              <X aria-hidden="true" />
            </button>
            <header>
              <p className="eyebrow"><Images aria-hidden="true" size={15} /> 2026 Kampüs Arşivi</p>
              <h2 id="album-viewer-title">{selectedAlbum.name}</h2>
              <p>{selectedAlbum.description}</p>
            </header>
            <div className="album-viewer-stage">
              <button type="button" aria-label="Önceki fotoğraf" onClick={() => movePhoto(-1)}><ChevronLeft aria-hidden="true" /></button>
              <div className="album-viewer-image" style={{ background: albumGradients[albumIndex][photoIndex] }}>
                <span>{selectedAlbum.moments[photoIndex]}</span>
              </div>
              <button type="button" aria-label="Sonraki fotoğraf" onClick={() => movePhoto(1)}><ChevronRight aria-hidden="true" /></button>
            </div>
            <div className="album-thumbnails" aria-label="Albüm fotoğrafları">
              {selectedAlbum.moments.map((moment, index) => (
                <button
                  type="button"
                  className={photoIndex === index ? "is-active" : ""}
                  aria-label={`${moment} görselini aç`}
                  aria-current={photoIndex === index ? "true" : undefined}
                  onClick={() => setPhotoIndex(index)}
                  key={moment}
                  style={{ background: albumGradients[albumIndex][index] }}
                >
                  <span>{index + 1}</span>
                </button>
              ))}
            </div>
            <p className="album-viewer-counter">{photoIndex + 1} / {selectedAlbum.moments.length} · {selectedAlbum.moments[photoIndex]}</p>
          </section>
        </div>
      )}
    </section>
  );
}

