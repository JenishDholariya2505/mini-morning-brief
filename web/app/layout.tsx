import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { parseTheme, THEME_COOKIE } from "@/lib/theme";
import "./globals.css";

// "latin-ext" contains the rupee sign.
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Mini Morning Brief",
  description: "What changed in the stocks you follow, in facts only.",
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Read on the server, so the first paint already has the chosen theme.
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);

  return (
    <html lang="en" data-theme={theme} className={inter.variable}>
      <body className="min-h-screen bg-page font-sans text-ink antialiased">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
