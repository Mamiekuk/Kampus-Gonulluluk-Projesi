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
import { translateUiText } from "@/lib/ui-translations";

export type Locale = "tr" | "en";

type Preferences = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

const PreferencesContext = createContext<Preferences | null>(null);
const textSources = new WeakMap<Text, string>();
const attributeSources = new WeakMap<Element, Map<string, string>>();
const readonlyValueSources = new WeakMap<HTMLInputElement, string>();
const translatedAttributes = ["aria-label", "placeholder", "title"] as const;

function isTranslatableTextNode(node: Text) {
  const parent = node.parentElement;
  return Boolean(
    parent
      && !parent.closest("script, style, noscript, [data-no-translate]"),
  );
}

function translateTextNode(node: Text, locale: Locale, sourceChanged = false) {
  if (!isTranslatableTextNode(node)) return;
  const current = node.nodeValue ?? "";
  const previousSource = textSources.get(node);
  const expectedTranslation = previousSource === undefined
    ? undefined
    : translateUiText(previousSource.trim());
  const currentTrimmed = current.trim();

  if (previousSource !== undefined && current !== previousSource && currentTrimmed !== expectedTranslation) {
    textSources.set(node, current);
  } else if (sourceChanged && previousSource !== undefined && locale === "en" && currentTrimmed === expectedTranslation) {
    return;
  }

  if (previousSource === undefined) textSources.set(node, current);
  const source = textSources.get(node) ?? current;
  if (locale === "tr") {
    if (node.nodeValue !== source) node.nodeValue = source;
    return;
  }

  const leading = source.match(/^\s*/)?.[0] ?? "";
  const trailing = source.match(/\s*$/)?.[0] ?? "";
  const core = source.slice(leading.length, source.length - trailing.length);
  if (!core) return;
  const translated = `${leading}${translateUiText(core)}${trailing}`;
  if (node.nodeValue !== translated) node.nodeValue = translated;
}

function translateElementAttributes(element: Element, locale: Locale, sourceChanged = false) {
  let sources = attributeSources.get(element);
  if (!sources) {
    sources = new Map<string, string>();
    attributeSources.set(element, sources);
  }

  translatedAttributes.forEach((attribute) => {
    if (!element.hasAttribute(attribute)) return;
    const current = element.getAttribute(attribute) ?? "";
    const previousSource = sources.get(attribute);
    if (previousSource !== undefined && current !== previousSource && current !== translateUiText(previousSource)) {
      sources.set(attribute, current);
    } else if (sourceChanged && previousSource !== undefined && locale === "en" && current === translateUiText(previousSource)) {
      return;
    }

    if (previousSource === undefined) sources.set(attribute, current);
    const source = sources.get(attribute) ?? current;
    const next = locale === "en" ? translateUiText(source) : source;
    if (current !== next) element.setAttribute(attribute, next);
  });
}

function translateReadonlyValue(element: Element, locale: Locale) {
  if (!(element instanceof HTMLInputElement) || !element.readOnly) return;
  const current = element.value;
  const previousSource = readonlyValueSources.get(element);
  if (
    previousSource !== undefined
      && current !== previousSource
      && current !== translateUiText(previousSource)
  ) readonlyValueSources.set(element, current);
  else if (previousSource === undefined) readonlyValueSources.set(element, current);

  const source = readonlyValueSources.get(element) ?? current;
  const next = locale === "en" ? translateUiText(source) : source;
  if (element.value !== next) element.value = next;
}

function translateTree(root: Node, locale: Locale) {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root as Text, locale);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;

  if (root instanceof Element) {
    translateElementAttributes(root, locale);
    translateReadonlyValue(root, locale);
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let current = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) translateTextNode(current as Text, locale);
    else if (current instanceof Element) {
      translateElementAttributes(current, locale);
      translateReadonlyValue(current, locale);
    }
    current = walker.nextNode();
  }
}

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

  useEffect(() => {
    document.documentElement.lang = locale;
    translateTree(document.documentElement, locale);

    const observer = new MutationObserver((mutations) => {
      observer.disconnect();
      mutations.forEach((mutation) => {
        if (mutation.type === "characterData") {
          translateTextNode(mutation.target as Text, locale, true);
          return;
        }
        if (mutation.type === "attributes") {
          translateElementAttributes(mutation.target as Element, locale, true);
          return;
        }
        mutation.addedNodes.forEach((node) => translateTree(node, locale));
      });
      observer.observe(document.documentElement, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: [...translatedAttributes],
      });
    });

    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...translatedAttributes],
    });
    return () => observer.disconnect();
  }, [locale]);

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
        aria-label={locale === "tr" ? "Switch to English" : "Switch to Turkish"}
        title={locale === "tr" ? "English" : "Turkish"}
      >
        <Languages aria-hidden="true" size={18} />
        <span>{locale === "tr" ? "EN" : "TR"}</span>
      </button>
    </div>
  );
}
