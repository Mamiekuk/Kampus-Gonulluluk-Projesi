"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function ChoiceSelect({
  label,
  description,
  value,
  options,
  placeholder = "Seçim yapın",
  error,
  onChange,
}: {
  label: string;
  description?: string;
  value?: string;
  options: readonly string[];
  placeholder?: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function close(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="choice-field" ref={rootRef}>
      <label>
        {label}
        {description && <span>{description}</span>}
      </label>
      <button
        className={error ? "choice-trigger has-error" : "choice-trigger"}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className={value ? "" : "is-placeholder"}>
          {value || placeholder}
        </span>
        <ChevronDown aria-hidden="true" size={18} />
      </button>
      {open && (
        <div className="choice-options" role="listbox">
          {options.map((option) => (
            <button
              type="button"
              key={option}
              role="option"
              aria-selected={value === option}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {option}
              {value === option && <Check aria-hidden="true" size={16} />}
            </button>
          ))}
        </div>
      )}
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
