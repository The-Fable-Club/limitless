import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/meta";
import "./globals.css";

// Limitless's type is omarchy.org's: Geist for headings, JetBrains Mono for everything else.
// next/font serves both from this site, so the CSP needs no font host.
const sans = Geist({ subsets: ["latin"], variable: "--lx-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--lx-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Limitless — The Fable Club", template: "%s — The Fable Club" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
