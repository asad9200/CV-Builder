import { createContext } from 'react';

export type ThemeMode = 'light' | 'dark';

export type ThemeContextType = {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
};

export const ThemeContext = createContext<ThemeContextType | null>(null);
