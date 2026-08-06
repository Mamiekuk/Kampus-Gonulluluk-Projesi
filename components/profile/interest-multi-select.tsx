"use client";

import { Check, CheckCircle2, Plus, Save, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { interestOptions } from "@/lib/demo-data";

export function InterestMultiSelect() {
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const savedTimer = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetch("/api/profil/ilgi-alanlari")
        .then(async (response) => {
          const result = await response.json() as {
            success: boolean;
            data?: { interests: string[] };
            message?: string;
          };
          if (!response.ok || !result.success || !result.data) {
            throw new Error(result.message ?? "İlgi alanları yüklenemedi.");
          }
          setSelected(result.data.interests);
        })
        .catch((loadError) => {
          setError(loadError instanceof Error ? loadError.message : "İlgi alanları yüklenemedi.");
        })
        .finally(() => setBusy(false));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function toggle(option: string) {
    setSaved(false);
    setSelected((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option],
    );
  }

  async function saveInterests() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/profil/ilgi-alanlari", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ interests: selected }),
      });
      const result = await response.json() as {
        success: boolean;
        data?: { interests: string[] };
        message?: string;
      };
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message ?? "İlgi alanları kaydedilemedi.");
      }
      setSelected(result.data.interests);
      setOpen(false);
      setSaved(true);
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
      savedTimer.current = window.setTimeout(() => setSaved(false), 4200);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "İlgi alanları kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="interest-select">
      <div className="interest-tags" aria-live="polite">
        {selected.map((item) => (
          <button
            className="selected-interest"
            key={item}
            type="button"
            onClick={() => toggle(item)}
            aria-label={`${item} ilgi alanını kaldır`}
          >
            <span>{item}</span>
            <X aria-hidden="true" size={14} />
          </button>
        ))}
        <button
          className="add-interest"
          type="button"
          disabled={busy}
          aria-expanded={open}
          aria-controls="interest-options"
          onClick={() => setOpen((value) => !value)}
        >
          <Plus aria-hidden="true" size={16} />
          İlgi alanı ekle
        </button>
      </div>

      {open && (
        <div
          className="interest-popover"
          id="interest-options"
          role="listbox"
          aria-label="İlgi alanları"
          aria-multiselectable="true"
        >
          {interestOptions.map((option) => {
            const active = selected.includes(option);
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => toggle(option)}
              >
                <span>{option}</span>
                {active && <Check aria-hidden="true" size={16} />}
              </button>
            );
          })}
        </div>
      )}

      <div className="interest-save-row">
        <div>
          <p>
            İlgi alanların, ana sayfadaki etkinlik önerilerinin sırasını belirler.
          </p>
          <span className="interest-selection-count">
            {selected.length
              ? `${selected.length} ilgi alanı seçildi`
              : "Henüz ilgi alanı seçmedin"}
          </span>
        </div>
        <button
          className="primary-button compact-button"
          type="button"
          disabled={busy}
          onClick={() => void saveInterests()}
        >
          <Save aria-hidden="true" size={16} />
          {busy ? "Kaydediliyor…" : "Değişiklikleri kaydet"}
        </button>
      </div>

      {error && <p className="interest-save-error" role="alert">{error}</p>}

      {saved && (
        <p className="interest-saved-message" role="status">
          <CheckCircle2 aria-hidden="true" size={17} />
          İlgi alanların kaydedildi.
        </p>
      )}
    </div>
  );
}
