import { createContext, useContext, useMemo, useSyncExternalStore } from 'react';

const ThemeContext = createContext({ theme: 'light', toggleTheme: () => {} });

// The `dark` class on <html> is the one source of truth. index.html sets it from
// localStorage before the page is drawn, so dark mode never flashes white first.
const listeners = new Set();
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const current = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

function toggleTheme() {
  const theme = current() === 'light' ? 'dark' : 'light';
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem('sasa-theme', theme);
  } catch {
    // private browsing: the choice lasts until the page is closed
  }
  listeners.forEach((fn) => fn());
}

/** Provides the light/dark theme; the choice is remembered in localStorage. */
export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(subscribe, current, () => 'light');
  const value = useMemo(() => ({ theme, toggleTheme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);
