// MD3 color scheme definitions
// Generated from Material Theme Builder exports (m3.material.io/theme-builder)

export type ThemeKey = "light" | "dark" | "forest" | "forest-dark";

export type ColorScheme = {
  isDark: boolean;
  // Primary
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  // Secondary
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  // Tertiary
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  // Surface
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  // Outline
  outline: string;
  outlineVariant: string;
  // Error
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  // Inverse
  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;
  // Misc
  scrim: string;
  overlay: string;
  // Convenience aliases
  bg: string;
  cardBg: string;
  inputBg: string;
  accent: string;
  accentLight: string;
  textPrimary: string;
  textSecondary: string;
  divider: string;
  iconFg: string;
  progressFg: string;
  progressBg: string;
  presetBg: string;
};

export const THEMES: Record<ThemeKey, ColorScheme> = {
  // ─── Light — seed #769CDF ────────────────────────────────────────────────────
  light: {
    isDark: false,
    primary: "#415F91",
    onPrimary: "#FFFFFF",
    primaryContainer: "#D6E3FF",
    onPrimaryContainer: "#284777",
    secondary: "#565F71",
    onSecondary: "#FFFFFF",
    secondaryContainer: "#DAE2F9",
    onSecondaryContainer: "#3E4759",
    tertiary: "#705575",
    onTertiary: "#FFFFFF",
    tertiaryContainer: "#FAD8FD",
    onTertiaryContainer: "#573E5C",
    surface: "#F9F9FF",
    onSurface: "#191C20",
    surfaceVariant: "#E0E2EC",
    onSurfaceVariant: "#44474E",
    surfaceContainerLowest: "#FFFFFF",
    surfaceContainerLow: "#F3F3FA",
    surfaceContainer: "#EDEDF4",
    surfaceContainerHigh: "#E7E8EE",
    surfaceContainerHighest: "#E2E2E9",
    outline: "#74777F",
    outlineVariant: "#C4C6D0",
    error: "#BA1A1A",
    onError: "#FFFFFF",
    errorContainer: "#FFDAD6",
    onErrorContainer: "#93000A",
    inverseSurface: "#2E3036",
    inverseOnSurface: "#F0F0F7",
    inversePrimary: "#AAC7FF",
    scrim: "rgba(0,0,0,0.5)",
    overlay: "rgba(0,0,0,0.5)",
    bg: "#F9F9FF",
    cardBg: "#DAE2F9",
    inputBg: "#D6E3FF",
    accent: "#415F91",
    accentLight: "#D6E3FF",
    textPrimary: "#191C20",
    textSecondary: "#44474E",
    divider: "#C4C6D0",
    iconFg: "#284777",
    progressFg: "#415F91",
    progressBg: "#FFFFFF",
    presetBg: "#EDEDF4",
  },

  // ─── Dark — seed #769CDF ─────────────────────────────────────────────────────
  dark: {
    isDark: true,
    primary: "#AAC7FF",
    onPrimary: "#0A305F",
    primaryContainer: "#284777",
    onPrimaryContainer: "#D6E3FF",
    secondary: "#BEC6DC",
    onSecondary: "#283141",
    secondaryContainer: "#3E4759",
    onSecondaryContainer: "#DAE2F9",
    tertiary: "#DDBCE0",
    onTertiary: "#3F2844",
    tertiaryContainer: "#573E5C",
    onTertiaryContainer: "#FAD8FD",
    surface: "#111318",
    onSurface: "#E2E2E9",
    surfaceVariant: "#44474E",
    onSurfaceVariant: "#C4C6D0",
    surfaceContainerLowest: "#0C0E13",
    surfaceContainerLow: "#191C20",
    surfaceContainer: "#1D2024",
    surfaceContainerHigh: "#282A2F",
    surfaceContainerHighest: "#33353A",
    outline: "#8E9099",
    outlineVariant: "#44474E",
    error: "#FFB4AB",
    onError: "#690005",
    errorContainer: "#93000A",
    onErrorContainer: "#FFDAD6",
    inverseSurface: "#E2E2E9",
    inverseOnSurface: "#2E3036",
    inversePrimary: "#415F91",
    scrim: "rgba(0,0,0,0.5)",
    overlay: "rgba(0,0,0,0.5)",
    bg: "#111318",
    cardBg: "#282A2F",
    inputBg: "#3E4759",
    accent: "#AAC7FF",
    accentLight: "#284777",
    textPrimary: "#E2E2E9",
    textSecondary: "#C4C6D0",
    divider: "#44474E",
    iconFg: "#D6E3FF",
    progressFg: "#AAC7FF",
    progressBg: "#3E4759",
    presetBg: "#1D2024",
  },

  // ─── Forest Light — seed #63A002 ─────────────────────────────────────────────
  forest: {
    isDark: false,
    primary: "#4C662B",
    onPrimary: "#FFFFFF",
    primaryContainer: "#CDEDA3",
    onPrimaryContainer: "#354E16",
    secondary: "#586249",
    onSecondary: "#FFFFFF",
    secondaryContainer: "#DCE7C8",
    onSecondaryContainer: "#404A33",
    tertiary: "#386663",
    onTertiary: "#FFFFFF",
    tertiaryContainer: "#BCECE7",
    onTertiaryContainer: "#1F4E4B",
    surface: "#F9FAEF",
    onSurface: "#1A1C16",
    surfaceVariant: "#E1E4D5",
    onSurfaceVariant: "#44483D",
    surfaceContainerLowest: "#FFFFFF",
    surfaceContainerLow: "#F3F4E9",
    surfaceContainer: "#EEEFE3",
    surfaceContainerHigh: "#E8E9DE",
    surfaceContainerHighest: "#E2E3D8",
    outline: "#75796C",
    outlineVariant: "#C5C8BA",
    error: "#BA1A1A",
    onError: "#FFFFFF",
    errorContainer: "#FFDAD6",
    onErrorContainer: "#93000A",
    inverseSurface: "#2F312A",
    inverseOnSurface: "#F1F2E6",
    inversePrimary: "#B1D18A",
    scrim: "rgba(0,0,0,0.5)",
    overlay: "rgba(0,0,0,0.5)",
    bg: "#F9FAEF",
    cardBg: "#DCE7C8",
    inputBg: "#CDEDA3",
    accent: "#4C662B",
    accentLight: "#CDEDA3",
    textPrimary: "#1A1C16",
    textSecondary: "#44483D",
    divider: "#C5C8BA",
    iconFg: "#354E16",
    progressFg: "#4C662B",
    progressBg: "#FFFFFF",
    presetBg: "#EEEFE3",
  },

  // ─── Forest Dark — seed #63A002 ──────────────────────────────────────────────
  "forest-dark": {
    isDark: true,
    primary: "#B1D18A",
    onPrimary: "#1F3701",
    primaryContainer: "#354E16",
    onPrimaryContainer: "#CDEDA3",
    secondary: "#BFCBAD",
    onSecondary: "#2A331E",
    secondaryContainer: "#404A33",
    onSecondaryContainer: "#DCE7C8",
    tertiary: "#A0D0CB",
    onTertiary: "#003735",
    tertiaryContainer: "#1F4E4B",
    onTertiaryContainer: "#BCECE7",
    surface: "#12140E",
    onSurface: "#E2E3D8",
    surfaceVariant: "#44483D",
    onSurfaceVariant: "#C5C8BA",
    surfaceContainerLowest: "#0C0F09",
    surfaceContainerLow: "#1A1C16",
    surfaceContainer: "#1E201A",
    surfaceContainerHigh: "#282B24",
    surfaceContainerHighest: "#33362E",
    outline: "#8F9285",
    outlineVariant: "#44483D",
    error: "#FFB4AB",
    onError: "#690005",
    errorContainer: "#93000A",
    onErrorContainer: "#FFDAD6",
    inverseSurface: "#E2E3D8",
    inverseOnSurface: "#2F312A",
    inversePrimary: "#4C662B",
    scrim: "rgba(0,0,0,0.5)",
    overlay: "rgba(0,0,0,0.5)",
    bg: "#12140E",
    cardBg: "#282B24",
    inputBg: "#404A33",
    accent: "#B1D18A",
    accentLight: "#354E16",
    textPrimary: "#E2E3D8",
    textSecondary: "#C5C8BA",
    divider: "#44483D",
    iconFg: "#CDEDA3",
    progressFg: "#B1D18A",
    progressBg: "#404A33",
    presetBg: "#1E201A",
  },
};

export const THEME_META: Record<ThemeKey, { name: string; primary: string; container: string }> = {
  light:        { name: "Light",       primary: "#415F91", container: "#D6E3FF" },
  dark:         { name: "Dark",        primary: "#AAC7FF", container: "#284777" },
  forest:       { name: "Forest",      primary: "#4C662B", container: "#CDEDA3" },
  "forest-dark": { name: "Forest Dark", primary: "#B1D18A", container: "#354E16" },
};
