import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export const LANGUAGE_STORAGE_KEY = "ubb-events-language";
export const LANGUAGES = [
  { code: "en", shortCode: "EN", name: "English", flag: "🇬🇧" },
  { code: "ro", shortCode: "RO", name: "Romanian", flag: "🇷🇴" },
  { code: "hu", shortCode: "HU", name: "Hungarian", flag: "🇭🇺" },
  { code: "de", shortCode: "DE", name: "German", flag: "🇩🇪" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

function readLanguage(): LanguageCode {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return LANGUAGES.some((item) => item.code === stored)
      ? (stored as LanguageCode)
      : "en";
  } catch {
    return "en";
  }
}

const Context = createContext<{
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => void;
} | null>(null);

export function LanguagePreferenceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, setState] = useState<LanguageCode>(readLanguage);
  const setLanguage = (next: LanguageCode) => {
    setState(next);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      /* memory fallback */
    }
  };
  return (
    <Context.Provider
      value={useMemo(() => ({ language, setLanguage }), [language])}
    >
      {children}
    </Context.Provider>
  );
}

export function useLanguagePreference() {
  const value = useContext(Context);
  if (!value)
    throw new Error(
      "useLanguagePreference must be used within LanguagePreferenceProvider",
    );
  return value;
}
