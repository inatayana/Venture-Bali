'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Theme = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
});

const THEME_KEY = 'baliwild_theme';

/**
 * Time-of-day default: daytime (06:00–17:59 local) → light,
 * night (18:00–05:59 local) → dark. Pure function so it is unit-testable.
 */
export function resolveThemeForHour(hour: number): Theme {
  return hour >= 6 && hour < 18 ? 'light' : 'dark';
}

/** Runs before paint; keep in sync with ThemeProvider. */
export function createThemeInitScript(
  storageKey: string = THEME_KEY,
  autoByClock = true
): string {
  return `
  (function () {
    try {
      var stored = localStorage.getItem('${storageKey}');
      var theme;
      if (stored === 'dark' || stored === 'light') {
        theme = stored;
      } else {
        var hour = new Date().getHours();
        theme = ${autoByClock ? "(hour >= 6 && hour < 18) ? 'light' : 'dark'" : "'light'"};
      }
      if (theme === 'dark') document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = theme;
    } catch (e) {}
  })();
`;
}

export const themeInitScript = createThemeInitScript();

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
}

export function ThemeProvider({
  children,
  storageKey = THEME_KEY,
  autoTheme = true,
}: {
  children: React.ReactNode;
  storageKey?: string;
  /** Guest pages follow the clock; the operator panel keeps an explicit light default. */
  autoTheme?: boolean;
}) {
  const [theme, setThemeState] = useState<Theme>('light');

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey);
    const initial: Theme =
      stored === 'dark' || stored === 'light'
        ? stored
        : autoTheme
          ? resolveThemeForHour(new Date().getHours())
          : 'light';
    setThemeState(initial);
    applyTheme(initial);
  }, [storageKey, autoTheme]);

  const value = useMemo(() => {
    const setTheme = (next: Theme) => {
      setThemeState(next);
      window.localStorage.setItem(storageKey, next);
      applyTheme(next);
    };
    return {
      theme,
      setTheme,
      toggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
    };
  }, [theme, storageKey]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
