import { createContext, useContext, useEffect, useState } from "react";
import { getSoundMuted, setSoundMuted } from "../utils/sound";

const THEME_KEY = "hanoi_theme";
const CONTRAST_KEY = "hanoi_high_contrast";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  const [highContrast, setHighContrast] = useState(() => {
    try {
      return localStorage.getItem(CONTRAST_KEY) === "true";
    } catch {
      return false;
    }
  });

  const [muted, setMuted] = useState(() => getSoundMuted());

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-contrast", highContrast ? "high" : "normal");
    try {
      localStorage.setItem(CONTRAST_KEY, String(highContrast));
    } catch {
      // ignore storage errors
    }
  }, [highContrast]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const toggleHighContrast = () => {
    setHighContrast((prev) => !prev);
  };

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      setSoundMuted(next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        highContrast,
        toggleHighContrast,
        muted,
        toggleMute,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
