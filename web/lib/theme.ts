export type Theme = "light" | "dark";

export const THEME_COOKIE = "theme";

/** Light, unless the visitor chose dark. */
export function parseTheme(value: string | undefined): Theme {
  return value === "dark" ? "dark" : "light";
}
