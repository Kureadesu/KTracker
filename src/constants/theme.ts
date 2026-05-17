// src/constants/theme.ts

export const Colors = {
  dark: {
    // Backgrounds
    bg: "#0A0A0F",
    bgCard: "#12121A",
    bgElevated: "#1A1A28",
    bgGlass: "rgba(26, 26, 40, 0.85)",

    // Brand
    primary: "#7C6EFA",
    primaryLight: "#9D93FB",
    primaryDark: "#5A4ED4",
    primaryGlow: "rgba(124, 110, 250, 0.25)",

    // Semantic
    success: "#34D399",
    successBg: "rgba(52, 211, 153, 0.12)",
    warning: "#FBBF24",
    warningBg: "rgba(251, 191, 36, 0.12)",
    danger: "#F87171",
    dangerBg: "rgba(248, 113, 113, 0.12)",
    info: "#60A5FA",
    infoBg: "rgba(96, 165, 250, 0.12)",

    // Text
    text: "#F0EFF8",
    textSecondary: "#8884A8",
    textMuted: "#4F4B6A",

    // Borders
    border: "rgba(255,255,255,0.06)",
    borderLight: "rgba(255,255,255,0.10)",

    // Gradient stops
    gradientStart: "#7C6EFA",
    gradientEnd: "#C084FC",
  },

  light: {
    bg: "#F5F4FE",
    bgCard: "#FFFFFF",
    bgElevated: "#ECEAF8",
    bgGlass: "rgba(255, 255, 255, 0.85)",

    primary: "#6C63FF",
    primaryLight: "#8B85FF",
    primaryDark: "#4A42D4",
    primaryGlow: "rgba(108, 99, 255, 0.20)",

    success: "#059669",
    successBg: "rgba(5, 150, 105, 0.10)",
    warning: "#D97706",
    warningBg: "rgba(217, 119, 6, 0.10)",
    danger: "#DC2626",
    dangerBg: "rgba(220, 38, 38, 0.10)",
    info: "#2563EB",
    infoBg: "rgba(37, 99, 235, 0.10)",

    text: "#1A1837",
    textSecondary: "#6B68A0",
    textMuted: "#A8A6CC",

    border: "rgba(0,0,0,0.06)",
    borderLight: "rgba(0,0,0,0.10)",

    gradientStart: "#6C63FF",
    gradientEnd: "#A855F7",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 9999,
};

export const Typography = {
  display: {
    fontFamily: "System",
    fontSize: 48,
    fontWeight: "700" as const,
    letterSpacing: -1.5,
  },
  h1: {
    fontFamily: "System",
    fontSize: 32,
    fontWeight: "700" as const,
    letterSpacing: -0.8,
  },
  h2: {
    fontFamily: "System",
    fontSize: 24,
    fontWeight: "700" as const,
    letterSpacing: -0.5,
  },
  h3: {
    fontFamily: "System",
    fontSize: 18,
    fontWeight: "600" as const,
    letterSpacing: -0.3,
  },
  body: {
    fontFamily: "System",
    fontSize: 15,
    fontWeight: "400" as const,
    letterSpacing: 0,
  },
  bodyMedium: {
    fontFamily: "System",
    fontSize: 15,
    fontWeight: "500" as const,
    letterSpacing: 0,
  },
  caption: {
    fontFamily: "System",
    fontSize: 12,
    fontWeight: "500" as const,
    letterSpacing: 0.3,
  },
  mono: {
    fontFamily: "System",
    fontSize: 13,
    fontWeight: "500" as const,
    letterSpacing: 0.5,
  },
};
