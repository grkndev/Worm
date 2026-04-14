// MD3 Light color scheme — seed color #6750A4
export const C = {
  // Primary
  primary: "#6750A4",
  onPrimary: "#FFFFFF",
  primaryContainer: "#EADDFF",
  onPrimaryContainer: "#21005D",

  // Secondary
  secondary: "#625B71",
  onSecondary: "#FFFFFF",
  secondaryContainer: "#E8DEF8",
  onSecondaryContainer: "#1D192B",

  // Tertiary
  tertiary: "#7D5260",
  onTertiary: "#FFFFFF",
  tertiaryContainer: "#FFD8E4",
  onTertiaryContainer: "#31111D",

  // Surface
  surface: "#FFFBFE",
  onSurface: "#1C1B1F",
  surfaceVariant: "#E7E0EC",
  onSurfaceVariant: "#49454F",
  surfaceContainerLowest: "#FFFFFF",
  surfaceContainerLow: "#F7F2FA",
  surfaceContainer: "#F3EDF7",
  surfaceContainerHigh: "#ECE6F0",
  surfaceContainerHighest: "#E6E0E9",

  // Outline
  outline: "#79747E",
  outlineVariant: "#CAC4D0",

  // Error
  error: "#B3261E",
  onError: "#FFFFFF",
  errorContainer: "#F9DEDC",
  onErrorContainer: "#410E0B",

  // Inverse
  inverseSurface: "#313033",
  inverseOnSurface: "#F4EFF4",
  inversePrimary: "#D0BCFF",

  // Scrim
  scrim: "rgba(0,0,0,0.5)",

  // ─── Aliases for convenience ───────────────────────────────────────────────
  bg: "#FFFBFE",
  overlay: "rgba(0,0,0,0.5)",
  cardBg: "#ECE6F0",            // surfaceContainerHigh
  inputBg: "#E8DEF8",           // secondaryContainer
  accent: "#6750A4",            // primary
  accentLight: "#EADDFF",       // primaryContainer
  textPrimary: "#1C1B1F",       // onSurface
  textSecondary: "#49454F",     // onSurfaceVariant
  divider: "#CAC4D0",           // outlineVariant
  iconFg: "#1D192B",            // onSecondaryContainer
  progressFg: "#6750A4",        // primary
  progressBg: "#E8DEF8",        // secondaryContainer
  presetBg: "#F3EDF7",          // surfaceContainer
} as const;
