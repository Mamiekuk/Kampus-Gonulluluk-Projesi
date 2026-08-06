"use client";

import { Check, CheckCircle2, Plus, Save, X } from "lucide-react";
import { useRef, useState } from "react";
import { interestOptions } from "@/lib/demo-data";

export function InterestMultiSelect() {
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const savedTimer = useRef<number | null>(null);

  function toggle(option: string) {
    setSaved(false);
    setSelected((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option],
    );
  }

  function saveInterests() {
    setOpen(false);
    setSaved(true);
    if (savedTimer.current) window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(false), 4200);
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
          onClick={saveInterests}
        >
          <Save aria-hidden="true" size={16} />
          Değişiklikleri kaydet
        </button>
      </div>

      {saved && (
        <p className="interest-saved-message" role="status">
          <CheckCircle2 aria-hidden="true" size={17} />
          İlgi alanların kaydedildi.
        </p>
      )}
    </div>
  );
}
