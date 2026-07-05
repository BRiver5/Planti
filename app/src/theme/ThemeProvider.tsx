import { createContext, useContext, ReactNode } from 'react';
import { colors, colorForStatus } from './colors';
import { spacing, radii } from './spacing';
import { typography } from './typography';
import { cardShadow } from './shadows';

const theme = { colors, colorForStatus, spacing, radii, typography, cardShadow };

type Theme = typeof theme;

const ThemeContext = createContext<Theme>(theme);

export function ThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
