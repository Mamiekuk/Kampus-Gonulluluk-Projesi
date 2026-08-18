"use client";

import { Pause, Play, Square, Volume2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const MAIN_CONTENT_ID = "main-content";

type ReaderMode = "idle" | "playing" | "paused";

function getReadablePageText() {
  const source = document.querySelector<HTMLElement>(
    "[data-audio-description], main",
  );
  if (!source) return "";

  const copy = source.cloneNode(true) as HTMLElement;
  copy
    .querySelectorAll(
      '[aria-hidden="true"], [data-speech-ignore], script, style, svg',
    )
    .forEach((element) => element.remove());

  return (copy.innerText || copy.textContent || "")
    .replace(/\s+/g, " ")
    .trim();
}

export function AccessibilityReader() {
  const pathname = usePathname();
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const [mode, setMode] = useState<ReaderMode>("idle");
  const [status, setStatus] = useState("Sesli rehber hazır.");

  useEffect(() => {
    const main = document.querySelector<HTMLElement>("main");
    if (main && !main.id) main.id = MAIN_CONTENT_ID;

    return () => {
      window.speechSynthesis?.cancel();
      utteranceRef.current = null;
    };
  }, [pathname]);

  function startReading() {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      setStatus("Bu tarayıcı sesli okumayı desteklemiyor.");
      return;
    }

    const pageText = getReadablePageText();
    if (!pageText) {
      setStatus("Bu sayfada okunabilir içerik bulunamadı.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(pageText);
    const language = document.documentElement.lang === "en" ? "en-US" : "tr-TR";
    const voice = window.speechSynthesis
      .getVoices()
      .find((candidate) =>
        candidate.lang.toLowerCase().startsWith(language.slice(0, 2)),
      );

    utterance.lang = language;
    utterance.rate = 0.92;
    utterance.pitch = 1;
    if (voice) utterance.voice = voice;

    utterance.onend = () => {
      utteranceRef.current = null;
      setMode("idle");
      setStatus("Sayfanın sesli okuması tamamlandı.");
    };
    utterance.onerror = (event) => {
      if (event.error === "canceled" || event.error === "interrupted") return;
      utteranceRef.current = null;
      setMode("idle");
      setStatus("Sesli okuma başlatılamadı.");
    };

    utteranceRef.current = utterance;
    setMode("playing");
    setStatus("Sayfa sesli okunuyor.");
    window.speechSynthesis.speak(utterance);
  }

  function togglePause() {
    if (mode === "playing") {
      window.speechSynthesis.pause();
      setMode("paused");
      setStatus("Sesli okuma duraklatıldı.");
      return;
    }

    window.speechSynthesis.resume();
    setMode("playing");
    setStatus("Sesli okuma devam ediyor.");
  }

  function stopReading() {
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setMode("idle");
    setStatus("Sesli okuma durduruldu.");
  }

  return (
    <aside
      className={
        mode === "idle"
          ? "accessibility-reader"
          : "accessibility-reader is-active"
      }
      aria-label="Sesli okuma kontrolleri"
      data-speech-ignore
    >
      {mode === "idle" ? (
        <button
          className="reader-start"
          type="button"
          onClick={startReading}
          aria-describedby="reader-live-status"
        >
          <Volume2 aria-hidden="true" size={20} />
          <span>Sayfayı sesli dinle</span>
          <small>Deneme</small>
        </button>
      ) : (
        <>
          <div className="reader-now-playing">
            <span aria-hidden="true">
              <Volume2 size={18} />
            </span>
            <div>
              <strong>Sesli rehber</strong>
              <span>
                {mode === "paused" ? "Okuma duraklatıldı" : "Sayfa okunuyor"}
              </span>
            </div>
          </div>
          <div className="reader-actions">
            <button type="button" onClick={togglePause}>
              {mode === "paused" ? (
                <Play aria-hidden="true" size={17} />
              ) : (
                <Pause aria-hidden="true" size={17} />
              )}
              <span>{mode === "paused" ? "Devam et" : "Duraklat"}</span>
            </button>
            <button type="button" onClick={stopReading}>
              <Square aria-hidden="true" size={15} />
              <span>Durdur</span>
            </button>
          </div>
        </>
      )}
      <p
        id="reader-live-status"
        className="reader-live-status"
        aria-live="polite"
      >
        {status}
      </p>
    </aside>
  );
}
