"use client";

import { Languages } from "lucide-react";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Locale = "tr" | "en";

type Preferences = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

const PreferencesContext = createContext<Preferences | null>(null);

export function UiPreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("tr");

  useEffect(() => {
    const storedLocale = window.localStorage.getItem("kampus-locale") as Locale | null;
    const resolvedLocale = storedLocale === "en" ? "en" : "tr";
    const timer = window.setTimeout(() => {
      setLocaleState(resolvedLocale);
      document.documentElement.dataset.theme = "dark";
      document.documentElement.lang = resolvedLocale;
      window.localStorage.setItem("kampus-theme", "dark");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function setLocale(next: Locale) {
    setLocaleState(next);
    document.documentElement.lang = next;
    window.localStorage.setItem("kampus-locale", next);
  }

  const value = useMemo(
    () => ({ locale, setLocale }),
    [locale],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used inside UiPreferencesProvider");
  return value;
}

export function PreferenceControls() {
  const { locale, setLocale } = usePreferences();

  return (
    <div className="preference-controls" aria-label="Dil seçeneği">
      <button
        className="preference-button"
        type="button"
        onClick={() => setLocale(locale === "tr" ? "en" : "tr")}
        aria-label={locale === "tr" ? "Switch to English" : "Türkçeye geç"}
        title={locale === "tr" ? "English" : "Türkçe"}
      >
        <Languages aria-hidden="true" size={18} />
        <span>{locale === "tr" ? "EN" : "TR"}</span>
      </button>
    </div>
  );
}
