import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";
export type FontSize = "sm" | "md" | "lg";

export const THEME_STORAGE_KEY = "color-scheme";
export const FONT_STORAGE_KEY = "unitu_font_size";

export interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  systemTheme: ResolvedTheme;
  fontSize: FontSize;
  setTheme: (pref: ThemePreference) => void;
  setFontSize: (size: FontSize) => void;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredTheme(): ThemePreference {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === "light" || raw === "dark" ? raw : "system";
  } catch {
    return "system";
  }
}

function readStoredFontSize(): FontSize {
  if (typeof window === "undefined") return "md";
  try {
    const raw = window.localStorage.getItem(FONT_STORAGE_KEY);
    return raw === "sm" || raw === "lg" ? raw : "md";
  } catch {
    return "md";
  }
}

function applyThemeToDocument(pref: ThemePreference, resolved: ResolvedTheme): void {
  if (typeof document === "undefined") return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = pref === "system" ? "light dark" : pref;
  }
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.classList.toggle("dark", resolved === "dark");
}

function applyFontSizeToDocument(size: FontSize): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.font = size;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(() => readStoredTheme());
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());
  const [fontSize, setFontSizeState] = useState<FontSize>(() => readStoredFontSize());

  const resolvedTheme: ResolvedTheme = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    applyThemeToDocument(theme, resolvedTheme);
  }, [theme, resolvedTheme]);

  useEffect(() => {
    applyFontSizeToDocument(fontSize);
  }, [fontSize]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? "dark" : "light");
    };
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    mql.addListener(onChange);
    return () => mql.removeListener(onChange);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        setThemeState(e.newValue === "light" || e.newValue === "dark" ? e.newValue : "system");
      } else if (e.key === FONT_STORAGE_KEY) {
        setFontSizeState(e.newValue === "sm" || e.newValue === "lg" ? e.newValue : "md");
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setTheme = useCallback((pref: ThemePreference) => {
    const valid: ThemePreference = pref === "light" || pref === "dark" ? pref : "system";
    setThemeState(valid);
    try {
      if (valid === "system") {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, valid);
      }
    } catch {
      // ignore storage quota / private mode errors
    }
  }, []);

  const setFontSize = useCallback((size: FontSize) => {
    const valid: FontSize = size === "sm" || size === "lg" ? size : "md";
    setFontSizeState(valid);
    try {
      window.localStorage.setItem(FONT_STORAGE_KEY, valid);
    } catch {
      // ignore storage quota / private mode errors
    }
  }, []);

  const cycleTheme = useCallback(() => {
    setTheme(theme === "system" ? "light" : theme === "light" ? "dark" : "system");
  }, [theme, setTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      systemTheme,
      fontSize,
      setTheme,
      setFontSize,
      cycleTheme,
    }),
    [theme, resolvedTheme, systemTheme, fontSize, setTheme, setFontSize, cycleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside <ThemeProvider>");
  }
  return ctx;
}
