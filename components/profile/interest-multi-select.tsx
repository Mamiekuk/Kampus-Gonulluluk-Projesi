"use client";

import { Check, Plus, Save, X } from "lucide-react";
import { useState } from "react";
import { interestOptions } from "@/lib/demo-data";

export function InterestMultiSelect({
  onSaved,
}: {
  onSaved: (count: number) => void;
}) {
  const [selected, setSelected] = useState<string[]>([
    "Teknoloji",
    "Yapay Zekâ",
    "Sosyal Sorumluluk",
  ]);
  const [open, setOpen] = useState(false);

  function toggle(option: string) {
    setSelected((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option],
    );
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
            {item}
            <X aria-hidden="true" size={14} />
          </button>
        ))}
        <button
          className="add-interest"
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <Plus aria-hidden="true" size={16} />
          İlgi alanı ekle
        </button>
      </div>
      {open && (
        <div className="interest-popover" role="listbox" aria-multiselectable="true">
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
        <p>
          İlgi alanların, ana sayfadaki etkinlik önerilerinin sırasını belirler.
        </p>
        <button
          className="primary-button compact-button"
          type="button"
          onClick={() => onSaved(selected.length)}
        >
          <Save aria-hidden="true" size={16} />
          Değişiklikleri kaydet
        </button>
      </div>
    </div>
  );
}
