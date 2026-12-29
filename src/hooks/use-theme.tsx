import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemeId = "dark" | "light" | "pink" | "lavender";

export type ThemeOption = {
  id: ThemeId;
  label: string;
  description: string;
  swatchBg: string;
  swatchAccent: string;
  themeColor: string;
  isDark: boolean;
};

export const THEME_STORAGE_KEY = "dizilog-theme";

export const THEMES: ThemeOption[] = [
  {
    id: "dark",
    label: "Koyu Mod",
    description: "Gece mavisi ve mor",
    swatchBg: "#0B0E14",
    swatchAccent: "#8B5CF6",
    themeColor: "#0B0E14",
    isDark: true,
  },
  {
    id: "light",
    label: "Aydınlık Mod",
    description: "Ferah beyaz ve koyu yazı",
    swatchBg: "#F7F8FC",
    swatchAccent: "#6D28D9",
    themeColor: "#F7F8FC",
    isDark: false,
  },
  {
    id: "pink",
    label: "Pembe Mod",
    description: "Pastel gül ve mürdüm yazı",
    swatchBg: "#FDF2F7",
    swatchAccent: "#DB2777",
    themeColor: "#FDF2F7",
    isDark: false,
  },
  {
    id: "lavender",
    label: "Lavanta Mod",
    description: "Yumuşak lavanta ve mor yazı",
    swatchBg: "#F4F0FF",
    swatchAccent: "#7C3AED",
    themeColor: "#F4F0FF",
    isDark: false,
  },
];

export function isValidTheme(value: unknown): value is ThemeId {
  return value === "dark" || value === "light" || value === "pink" || value === "lavender";
}

function applyThemeToDocument(themeId: ThemeId) {
  if (typeof document === "undefined") return;
  const option = THEMES.find((t) => t.id === themeId) ?? THEMES[0]!;
  const root = document.documentElement;
  root.dataset["theme"] = option.id;
  if (option.isDark) {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", option.themeColor);
  }
}

type ThemeContextValue = {
  theme: ThemeId;
  setTheme: (next: ThemeId) => void;
  currentTheme: ThemeOption;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
  currentTheme: THEMES[0]!,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (isValidTheme(saved)) {
        setThemeState(saved);
        applyThemeToDocument(saved);
        return;
      }
    } catch {
      // ignore storage access issues
    }
    applyThemeToDocument("dark");
  }, []);

  const setTheme = useCallback((next: ThemeId) => {
    setThemeState(next);
    applyThemeToDocument(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage access issues
    }
  }, []);

  const currentTheme = useMemo(() => THEMES.find((t) => t.id === theme) ?? THEMES[0]!, [theme]);

  const value = useMemo(() => ({ theme, setTheme, currentTheme }), [theme, setTheme, currentTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
