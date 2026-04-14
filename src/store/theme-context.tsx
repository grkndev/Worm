import { ColorScheme, ThemeKey, THEMES } from "@/constants/themes";
import React, { createContext, useContext } from "react";
import { useSettings } from "./settings-context";

const ThemeContext = createContext<ColorScheme>(THEMES.light);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const key = (settings.theme as ThemeKey) ?? "light";
  const scheme = THEMES[key] ?? THEMES.light;

  return (
    <ThemeContext.Provider value={scheme}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useColors(): ColorScheme {
  return useContext(ThemeContext);
}
