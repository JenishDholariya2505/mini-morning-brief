"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ViewTransition } from "react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const LINKS = [
  { href: "/", label: "Brief" },
  { href: "/watchlist", label: "Watchlist" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="on-header border-b border-white/12 bg-header text-white">
      <div className="container-page flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-8 py-3">
        <p className="flex items-center gap-2.5 font-bold tracking-tight">
          <Logo />
          Mini Morning Brief
        </p>
        <nav className="order-last flex gap-1 max-sm:w-full sm:order-none">
          {LINKS.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className="relative flex h-10 items-center px-4 font-medium text-header-muted transition-colors hover:text-white aria-[current=page]:text-white"
              >
                {label}
                {isActive && (
                  <ViewTransition name="active-page">
                    <span className="absolute inset-0 rounded-full bg-white/12" />
                  </ViewTransition>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
