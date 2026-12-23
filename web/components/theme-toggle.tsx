"use client";

import { parseTheme, THEME_COOKIE } from "@/lib/theme";

const ONE_YEAR_IN_SECONDS = 31_536_000;

export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={switchTheme}
      className="flex h-10 items-center gap-2 rounded-full border border-white/25 px-3.5 text-sm font-medium hover:border-white/60"
    >
      {/* CSS shows one of the two labels, so no React state is needed. */}
      <span className="contents dark:hidden">
        <MoonIcon />
        Dark theme
      </span>
      <span className="hidden dark:contents">
        <SunIcon />
        Light theme
      </span>
    </button>
  );
}

function switchTheme(): void {
  const page = document.documentElement;
  const theme = parseTheme(page.dataset.theme) === "dark" ? "light" : "dark";
  page.dataset.theme = theme;
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${ONE_YEAR_IN_SECONDS}; samesite=lax`;
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="theme-icon size-4 fill-current"
      aria-hidden
    >
      <path d="M6 1.5a6.5 6.5 0 1 0 8.5 8.5A5.5 5.5 0 0 1 6 1.5Z" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="theme-icon size-4 fill-current stroke-current stroke-[1.5] [stroke-linecap:round]"
      aria-hidden
    >
      <circle cx="8" cy="8" r="2.75" />
      <path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3 3l1 1M12 12l1 1M3 13l1-1M12 4l1-1" />
    </svg>
  );
}
