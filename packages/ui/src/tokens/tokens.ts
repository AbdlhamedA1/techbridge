/**
 * Token references for TypeScript consumers (inline styles, SVG fills, charts).
 * The CSS custom properties in `tokens.css` are the single source of truth;
 * these are only typed handles onto them, so nothing here duplicates a value.
 */

export const color = {
  bg: "var(--tb-bg)",
  bgRaised: "var(--tb-bg-raised)",
  surface: "var(--tb-surface)",
  surfaceSunken: "var(--tb-surface-sunken)",
  text: "var(--tb-text)",
  textSecondary: "var(--tb-text-secondary)",
  textMuted: "var(--tb-text-muted)",
  accent: "var(--tb-accent)",
  onAccent: "var(--tb-on-accent)",
  line: "var(--tb-line)",
  lineStrong: "var(--tb-line-strong)",
  cream: "var(--tb-cream-100)",
  creamSoft: "var(--tb-cream-200)",
  lilac: "var(--tb-lilac-200)",
  lilacInk: "var(--tb-lilac-ink)",
  pink: "var(--tb-pink-200)",
  pinkInk: "var(--tb-pink-ink)",
  blue: "var(--tb-blue-200)",
  blueInk: "var(--tb-blue-ink)",
  yellow: "var(--tb-yellow-200)",
  yellowInk: "var(--tb-yellow-ink)",
  success: "var(--tb-success)",
  warning: "var(--tb-warning)",
  danger: "var(--tb-danger)",
  info: "var(--tb-info)",
  sidebarBg: "var(--tb-sidebar-bg)",
  sidebarText: "var(--tb-sidebar-text)",
} as const;

export const space = {
  0: "var(--tb-space-0)",
  1: "var(--tb-space-1)",
  2: "var(--tb-space-2)",
  3: "var(--tb-space-3)",
  4: "var(--tb-space-4)",
  5: "var(--tb-space-5)",
  6: "var(--tb-space-6)",
  7: "var(--tb-space-7)",
  8: "var(--tb-space-8)",
  10: "var(--tb-space-10)",
  12: "var(--tb-space-12)",
  14: "var(--tb-space-14)",
  16: "var(--tb-space-16)",
  20: "var(--tb-space-20)",
  24: "var(--tb-space-24)",
  32: "var(--tb-space-32)",
} as const;

export const radius = {
  xs: "var(--tb-radius-xs)",
  sm: "var(--tb-radius-sm)",
  md: "var(--tb-radius-md)",
  lg: "var(--tb-radius-lg)",
  xl: "var(--tb-radius-xl)",
  "2xl": "var(--tb-radius-2xl)",
  pill: "var(--tb-radius-pill)",
} as const;

export const text = {
  "2xs": "var(--tb-text-2xs)",
  xs: "var(--tb-text-xs)",
  sm: "var(--tb-text-sm)",
  md: "var(--tb-text-md)",
  base: "var(--tb-text-base)",
  lg: "var(--tb-text-lg)",
  xl: "var(--tb-text-xl)",
  "2xl": "var(--tb-text-2xl)",
  "3xl": "var(--tb-text-3xl)",
  "4xl": "var(--tb-text-4xl)",
  display: "var(--tb-text-display)",
} as const;

export const shadow = {
  xs: "var(--tb-shadow-xs)",
  sm: "var(--tb-shadow-sm)",
  md: "var(--tb-shadow-md)",
  lg: "var(--tb-shadow-lg)",
} as const;

export type Tone = "white" | "cream" | "lilac" | "pink" | "blue" | "yellow" | "ink";
