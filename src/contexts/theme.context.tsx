import { createContext, useContext, useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { STORAGE_KEYS } from "@/config/";

type Theme = "dark" | "light" | "system";

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  transparency: number;
  onSetTransparency: (transparency: number) => void;
};

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
  transparency: 10,
  onSetTransparency: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  storageKey = STORAGE_KEYS.THEME,
  ...props
}: ThemeProviderProps) {
  // Light theme only (black/dark surfaces were removed from the interface).
  const [theme, setTheme] = useState<Theme>("light");
  const [transparency, setTransparency] = useState<number>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.TRANSPARENCY);
    return stored ? parseInt(stored, 10) : 10;
  });

  // Restore durable UI preferences (theme + transparency) from the app data
  // directory so they survive abrupt exits, where localStorage may not flush.
  useEffect(() => {
    let cancelled = false;
    const loadPreferences = async () => {
      try {
        const saved = await invoke<string | null>("load_ui_preferences");
        if (!saved || cancelled) return;
        const parsed = JSON.parse(saved);
        if (typeof parsed.transparency === "number") {
          setTransparency(Math.min(100, Math.max(0, parsed.transparency)));
        }
        if (
          parsed.theme === "light" ||
          parsed.theme === "dark" ||
          parsed.theme === "system"
        ) {
          // The app uses a single light theme (no dark/black surfaces).
          setTheme("light");
        }
      } catch (error) {
        console.debug("Failed to load UI preferences:", error);
      }
    };
    loadPreferences();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistPreferences = (nextTheme: Theme, nextTransparency: number) => {
    invoke("save_ui_preferences", {
      config: JSON.stringify({
        theme: nextTheme,
        transparency: nextTransparency,
      }),
    }).catch((error) => {
      console.debug("Failed to save UI preferences:", error);
    });
  };

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const isSystemThemeDark = mediaQuery.matches;

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.TRANSPARENCY && e.newValue) {
        setTransparency(parseInt(e.newValue, 10));
      }
      if (e.key === storageKey && e.newValue) {
        setTheme(e.newValue as Theme);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [storageKey]);

  useEffect(() => {
    const root = window.document.documentElement;

    const applyTheme = (_currentTheme: Theme) => {
      // Black/dark surfaces are removed from the interface: always light.
      root.classList.remove("dark");
      root.classList.add("light");
    };

    const updateTheme = () => {
      if (theme === "system") {
        applyTheme("system");
      }
    };

    applyTheme(theme);

    if (theme === "system") {
      mediaQuery.addEventListener("change", updateTheme);
    }

    return () => {
      if (theme === "system") {
        mediaQuery.removeEventListener("change", updateTheme);
      }
    };
  }, [theme]);

  // Apply transparency globally to the whole overlay content
  useEffect(() => {
    const root = window.document.documentElement;
    const opacity = (100 - transparency) / 100;

    root.style.setProperty("--window-opacity", opacity.toString());
    root.style.setProperty("--opacity", opacity.toString());
  }, [transparency]);

  const onSetTransparency = (transparency: number) => {
    localStorage.setItem(STORAGE_KEYS.TRANSPARENCY, transparency.toString());
    setTransparency(transparency);
    persistPreferences(theme, transparency);
  };

  const value = {
    theme,
    setTheme: (_newTheme: Theme) => {
      // Light theme is fixed: no dark/black surfaces in the interface.
      localStorage.setItem(storageKey, "light");
      setTheme("light");
      persistPreferences("light", transparency);
    },
    isSystemThemeDark,
    transparency,
    onSetTransparency,
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");

  return context;
};
