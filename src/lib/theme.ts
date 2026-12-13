/** Accent colors the owner can pick. Each was checked for readable white text. */
export const ACCENTS = {
  paprika: "#cc4a22",
  olive: "#5a7a1c",
  ocean: "#2a62c9",
  plum: "#8b3a84",
  amber: "#a8650a",
  teal: "#0e7c72",
} as const;

export type Accent = keyof typeof ACCENTS;

export function isAccent(v: unknown): v is Accent {
  return typeof v === "string" && v in ACCENTS;
}

/** Light / dark appearance, saved per device in a cookie. */
export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_COOKIE = "nf-theme";

export function isTheme(v: unknown): v is Theme {
  return typeof v === "string" && (THEMES as readonly string[]).includes(v);
}
