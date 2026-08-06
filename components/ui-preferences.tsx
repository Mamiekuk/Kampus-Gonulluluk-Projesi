"use client";

import { Languages, Moon, Sun } from "lucide-react";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Locale = "tr" | "en";
type Theme = "light" | "dark";

type Preferences = {
  locale: Locale;
  theme: Theme;
  setLocale: (locale: Locale) => void;
  toggleTheme: () => void;
};

const PreferencesContext = createContext<Preferences | null>(null);

export function UiPreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("tr");
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("kampus-theme") as Theme | null;
    const storedLocale = window.localStorage.getItem("kampus-locale") as Locale | null;
    const resolvedTheme =
      storedTheme === "dark" || storedTheme === "light"
        ? storedTheme
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    const resolvedLocale = storedLocale === "en" ? "en" : "tr";
    const timer = window.setTimeout(() => {
      setTheme(resolvedTheme);
      setLocaleState(resolvedLocale);
      document.documentElement.dataset.theme = resolvedTheme;
      document.documentElement.lang = resolvedLocale;
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function toggleTheme() {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      window.localStorage.setItem("kampus-theme", next);
      return next;
    });
  }

  function setLocale(next: Locale) {
    setLocaleState(next);
    document.documentElement.lang = next;
    window.localStorage.setItem("kampus-locale", next);
  }

  const value = useMemo(
    () => ({ locale, theme, setLocale, toggleTheme }),
    [locale, theme],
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
  const { locale, setLocale, theme, toggleTheme } = usePreferences();

  return (
    <div className="preference-controls" aria-label="Görünüm ve dil seçenekleri">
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
      <button
        className="preference-button icon-only"
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
        title={theme === "dark" ? "Açık tema" : "Koyu tema"}
      >
        {theme === "dark" ? (
          <Sun aria-hidden="true" size={19} />
        ) : (
          <Moon aria-hidden="true" size={19} />
        )}
      </button>
    </div>
  );
}
